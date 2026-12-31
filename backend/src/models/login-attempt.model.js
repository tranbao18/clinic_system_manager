import mongoose from 'mongoose';

// Bộ đếm số lần thử (đăng nhập, quên mật khẩu). Lưu DB vì trên serverless bộ nhớ không dùng chung giữa các instance.
const loginAttemptSchema = new mongoose.Schema({
  _id: String, // hash của khóa đếm
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});

loginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Tự xóa khi hết hạn

export default mongoose.model('LoginAttempt', loginAttemptSchema);
