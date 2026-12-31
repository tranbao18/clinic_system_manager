import crypto from 'crypto';
import LoginAttempt from '../models/login-attempt.model.js';

const hashKey = (key) => crypto.createHash('sha256').update(key).digest('hex');

// Đếm TRƯỚC khi xử lý để các request gửi song song không cùng lọt qua. Quá `max` lần -> lỗi 429.
// Đếm theo username, không theo IP: đăng nhập đi qua máy chủ frontend nên backend thấy cùng một IP cho mọi người.
export async function countAttempt(key, { max, windowMs }) {
  const _id = hashKey(key);
  const now = Date.now();
  // TTL của MongoDB chạy trễ tới ~1 phút nên phải tự bỏ bộ đếm đã hết hạn
  await LoginAttempt.deleteOne({ _id, expiresAt: { $lte: new Date(now) } });

  const increment = () => LoginAttempt.findOneAndUpdate(
    { _id },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now + windowMs) } },
    { upsert: true, new: true }
  );
  const attempt = await increment().catch((err) => {
    if (err.code === 11000) return increment(); // 2 request cùng tạo bộ đếm
    throw err;
  });

  if (attempt.count === max) {
    // Thời gian khóa tính từ lần thử cuối cùng được phép
    await LoginAttempt.updateOne({ _id }, { expiresAt: new Date(now + windowMs) });
  }
  if (attempt.count > max) {
    const minutes = Math.max(1, Math.ceil((attempt.expiresAt.getTime() - now) / 60000));
    throw Object.assign(new Error(`Bạn đã thử quá nhiều lần. Vui lòng thử lại sau ${minutes} phút.`), { status: 429 });
  }
}

export const clearAttempts = (key) => LoginAttempt.deleteOne({ _id: hashKey(key) });
