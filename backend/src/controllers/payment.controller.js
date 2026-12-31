import dao from '../dao/payment.dao.js';
import Payment from '../models/payment.model.js';
import PaymentService from '../services/payment.service.js';
import UnmatchedPaymentService from '../services/unmatched-payment.service.js';
import pickFields from '../utils/pick-fields.js';

import errorStatus from '../utils/error-status.js';
// Không nhận vnp_txn_ref/vnp_transaction_no từ client: chỉ IPN VNPay (đã kiểm chữ ký) được ghi
const CREATE_FIELDS = ['invoice_id', 'method', 'amount', 'date'];
// Không cho chuyển payment sang hóa đơn khác hay tự đặt disabled
const UPDATE_FIELDS = ['method', 'amount', 'date'];

class PaymentController {
  async create(req, res) {
    try {
      const result = await PaymentService.create(pickFields(req.body, CREATE_FIELDS));
      res.status(201).json(result);
    } catch (err) {
      res.status(err.status || 400).json({ error: err.message });
    }
  }

  async findAll(req, res) {
    try {
      const result = await dao.findAll();
      res.json(result);
    } catch (err) {
      res.status(errorStatus(err)).json({ error: err.message });
    }
  }

  async findById(req, res) {
    try {
      const result = await dao.findById(req.params.id);
      if (!result) return res.status(404).json({ message: 'Not found' });
      res.json(result);
    } catch (err) {
      res.status(errorStatus(err)).json({ error: err.message });
    }
  }

  async findByInvoiceId(req, res) {
    try {
      const { invoiceId } = req.params;
      const payments = await Payment.find({
        invoice_id: invoiceId,
        disabled: false
      }).sort({ date: -1 });
      res.json(payments);
    } catch (err) {
      res.status(errorStatus(err)).json({ error: err.message });
    }
  }

  // Khoản VNPay đã nhận tiền nhưng chưa khớp hóa đơn
  async findUnmatched(req, res) {
    try {
      res.json(await UnmatchedPaymentService.findPending());
    } catch (err) {
      res.status(errorStatus(err)).json({ error: err.message });
    }
  }

  async resolveUnmatched(req, res) {
    try {
      res.json(await UnmatchedPaymentService.resolve(req.params.id, req.body?.status, req.user.sub));
    } catch (err) {
      res.status(errorStatus(err)).json({ error: err.message });
    }
  }

  async update(req, res) {
    try {
      const result = await PaymentService.update(req.params.id, pickFields(req.body, UPDATE_FIELDS));
      res.json(result);
    } catch (err) {
      res.status(err.status || 400).json({ error: err.message });
    }
  }

  async remove(req, res) {
    try {
      await PaymentService.remove(req.params.id);
      res.json({ message: 'Deleted' });
    } catch (err) {
      res.status(err.status || 400).json({ error: err.message });
    }
  }

  async restore(req, res) {
    try {
      await PaymentService.restore(req.params.id);
      res.json({ message: 'Restored' });
    } catch (err) {
      res.status(err.status || 400).json({ error: err.message });
    }
  }
}

export default new PaymentController();