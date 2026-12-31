import mongoose from 'mongoose';
const Schema = mongoose.Schema;

// Tiền VNPay đã nhận nhưng không khớp hóa đơn. Để riêng khỏi Payment nên không lọt vào số đã trả của hóa đơn
// cho tới khi Admin/Kế toán xử lý.
const unmatchedPaymentSchema = new Schema({
  vnp_txn_ref: { type: String, required: true, unique: true },
  vnp_transaction_no: { type: String },
  invoice_id: { type: Schema.Types.ObjectId, ref: 'Invoice' },
  amount: { type: Number, required: true },
  paid_at: { type: Date, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['pending', 'attached', 'refunded'], default: 'pending' },
  resolved_by: { type: Schema.Types.ObjectId, ref: 'User' },
  resolved_at: { type: Date },
  created_at: { type: Date, default: Date.now },
  locked_until: { type: Date, select: false }, // khóa ngắn hạn khi xử lý
});

export default mongoose.model('UnmatchedPayment', unmatchedPaymentSchema);
