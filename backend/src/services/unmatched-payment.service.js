import UnmatchedPayment from '../models/unmatched-payment.model.js';
import notificationDao from '../dao/notification.dao.js';
import PaymentService from './payment.service.js';
import withDocLock from '../utils/doc-lock.js';

const RESOLVER_ROLES = ['Admin', 'Accountant'];
const httpError = (status, message) => Object.assign(new Error(message), { status });

class UnmatchedPaymentService {
  // Lỗi khi lưu được ném ra ngoài để IPN trả mã lỗi và VNPay gọi lại
  async record(data) {
    let doc;
    try {
      doc = await UnmatchedPayment.create(data);
    } catch (err) {
      if (err.code === 11000) return; // IPN gọi lặp lại
      throw err;
    }

    // Lỗi thông báo không được làm hỏng việc ghi nhận tiền
    const amount = new Intl.NumberFormat('vi-VN').format(doc.amount);
    await Promise.all(RESOLVER_ROLES.map((role) => notificationDao.createForRole(role, {
      type: 'payment_unmatched',
      title: 'Khoản VNPay cần đối soát',
      message: `Đã nhận ${amount}đ qua VNPay nhưng chưa ghi vào hóa đơn: ${doc.reason}.`,
      related_id: doc._id,
      related_type: 'unmatched_payment',
    }))).catch((err) => console.error('Không tạo được thông báo đối soát VNPay:', err.message));
  }

  findPending() {
    return UnmatchedPayment.find({ status: 'pending' }).sort({ paid_at: -1 });
  }

  // attached: ghi thành khoản thanh toán của hóa đơn gốc; refunded: đã hoàn tiền cho khách ngoài hệ thống
  async resolve(id, status, userId) {
    if (!['attached', 'refunded'].includes(status)) throw httpError(400, 'Cách xử lý không hợp lệ');

    return withDocLock(UnmatchedPayment, id, async (doc) => {
      if (doc.status !== 'pending') throw httpError(409, 'Khoản này đã được xử lý, vui lòng tải lại trang');

      if (status === 'attached') {
        try {
          await PaymentService.create({
            invoice_id: doc.invoice_id,
            method: 'VNPay',
            amount: doc.amount,
            date: doc.paid_at,
            vnp_txn_ref: doc.vnp_txn_ref,
            vnp_transaction_no: doc.vnp_transaction_no,
          });
        } catch (err) {
          // Lần trước đã ghi thanh toán nhưng dừng trước khi đổi trạng thái -> chỉ cần đổi trạng thái
          if (err.code !== 'DUPLICATE_TXN') throw err;
        }
      }
      return UnmatchedPayment.findByIdAndUpdate(
        id,
        { status, resolved_by: userId, resolved_at: new Date() },
        { new: true }
      );
    });
  }
}

export default new UnmatchedPaymentService();
