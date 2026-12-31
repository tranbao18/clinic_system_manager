// Chạy: TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm test
// Dùng DB riêng tên ngẫu nhiên và xóa khi xong, không đọc .env.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const skip = process.env.TEST_MONGO_URI ? false : 'cần TEST_MONGO_URI';
process.env.MONGO_URI = process.env.TEST_MONGO_URI;
process.env.MONGO_DB_NAME = `clinic_test_${crypto.randomBytes(4).toString('hex')}`;
process.env.JWT_SECRET = 'test-secret';
process.env.TOKEN_EXPIRE = '1h';
process.env.FIELD_ENCRYPTION_KEY = 'a'.repeat(64);
process.env.VNPAY_TMN_CODE = 'TEST';
process.env.VNPAY_HASH_SECRET = 'test-hash-secret';

const M = {};
let server, base, adminToken;

const api = async (method, path, body, token = adminToken) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json().catch(() => null) };
};

before(async () => {
  if (skip) return;
  const connectDB = (await import('../src/config/db.js')).default;
  await connectDB();
  const load = async (key, file) => { M[key] = (await import(`../src/models/${file}.model.js`)).default; };
  await Promise.all([
    load('Employee', 'employee'), load('User', 'user'), load('Patient', 'patient'), load('Appointment', 'appointment'),
    load('MedicalRecord', 'medical-record'), load('Payroll', 'payroll'), load('Invoice', 'invoice'), load('Payment', 'payment'),
    load('Unmatched', 'unmatched-payment'), load('Notification', 'notification'), load('LoginAttempt', 'login-attempt'),
  ]);
  await Promise.all(Object.values(M).map((m) => m.init()));
  const admin = await M.User.create({ username: 'admin', password_hash: await bcrypt.hash('dung-mat-khau', 4), role: 'Admin' });
  adminToken = jwt.sign({ sub: String(admin._id), role: 'Admin' }, process.env.JWT_SECRET);
  const app = (await import('../server.js')).default;
  await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (skip) return;
  server?.closeAllConnections();
  server?.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

const newDoctor = async (name) => {
  const employee = await M.Employee.create({ fullname: name, position: 'Bác sĩ' });
  await M.User.create({ username: name, password_hash: 'x', role: 'Doctor', employee_id: employee._id });
  return employee;
};

test('xóa nhân viên giữ nguyên hồ sơ, chặn khi còn lịch hẹn sắp tới', { skip }, async () => {
  const doctor = await newDoctor('bs-xoa');
  const patient = await M.Patient.create({ fullname: 'BN' });
  const record = await M.MedicalRecord.create({ doctor_id: doctor._id, patient_id: patient._id, diagnosis: 'x' });
  const payroll = await M.Payroll.create({ employee_id: doctor._id, net_salary: 1 });
  const appointment = await M.Appointment.create({
    doctor_id: doctor._id, patient_id: patient._id, appointment_date: new Date(Date.now() + 864e5),
  });

  const blocked = await api('DELETE', `/api/employees/${doctor._id}`);
  assert.equal(blocked.status, 409);
  assert.equal((await M.Employee.findById(doctor._id)).disabled, false);

  await M.Appointment.updateOne({ _id: appointment._id }, { status: 'Cancelled' });
  assert.equal((await api('DELETE', `/api/employees/${doctor._id}`)).status, 200);
  assert.equal((await M.Employee.findById(doctor._id)).disabled, true);
  assert.equal((await M.User.findOne({ employee_id: doctor._id })).disabled, true);
  for (const [model, doc] of [[M.MedicalRecord, record], [M.Payroll, payroll], [M.Appointment, appointment]]) {
    assert.equal((await model.findById(doc._id)).disabled, false, model.modelName);
  }

  assert.equal((await api('DELETE', `/api/employees/${doctor._id}?hard=true`)).status, 409);
  assert.ok(await M.MedicalRecord.exists({ _id: record._id }));

  assert.equal((await api('PUT', `/api/employees/${doctor._id}/restore`)).status, 200);
  assert.equal((await M.User.findOne({ employee_id: doctor._id })).disabled, false);
});

test('xóa vĩnh viễn được khi nhân viên không có hồ sơ và đã ở thùng rác', { skip }, async () => {
  const employee = await newDoctor('bs-trong');
  assert.equal((await api('DELETE', `/api/employees/${employee._id}?hard=true`)).status, 400);
  await api('DELETE', `/api/employees/${employee._id}`);
  assert.equal((await api('DELETE', `/api/employees/${employee._id}?hard=true`)).status, 200);
  assert.equal(await M.Employee.exists({ _id: employee._id }), null);
  assert.equal(await M.User.exists({ employee_id: employee._id }), null);
});

test('đổi từng ca trực không ghi đè các ca khác', { skip }, async () => {
  const doctor = await newDoctor('bs-lich');
  const shift = (date, start = '08:00', end = '16:00') => ({ date, start, end });
  const url = `/api/schedules/${doctor._id}`;
  const dates = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04'];

  // Thêm song song: không ca nào bị mất
  const added = await Promise.all(dates.map((d) => api('PATCH', url, { shift: shift(d) })));
  assert.deepEqual(added.map((r) => r.status), [200, 200, 200, 200]);
  const saved = async () => (await M.Employee.findById(doctor._id)).shift_schedule.map((s) => `${s.date} ${s.start}`).sort();
  assert.deepEqual(await saved(), dates.map((d) => `${d} 08:00`));

  assert.equal((await api('PATCH', url, { shift: shift('2026-01-01', '10:00', '18:00') })).status, 400);
  assert.equal((await api('PATCH', url, { original: shift('2026-01-01'), shift: shift('2026-01-01', '09:00', '17:00') })).status, 200);
  assert.equal((await api('PATCH', url, { original: shift('2026-01-02') })).status, 200);
  assert.equal((await api('PATCH', url, { original: shift('2026-01-02') })).status, 409);
  assert.equal((await api('PATCH', url, {})).status, 400);
  assert.deepEqual(await saved(), ['2026-01-01 09:00', '2026-01-03 08:00', '2026-01-04 08:00']);
});

test('khoản VNPay không khớp được giữ lại để đối soát', { skip }, async () => {
  const vnpay = (await import('../src/utils/vnpay.js')).default;
  const ipn = async (ref, amount, code = '00') => {
    const params = {
      vnp_TxnRef: ref, vnp_Amount: String(amount * 100), vnp_ResponseCode: code, vnp_TransactionStatus: code,
      vnp_TransactionNo: '123', vnp_PayDate: '20260101100000',
    };
    vnpay._loadConfig();
    const query = new URLSearchParams({ ...params, vnp_SecureHash: vnpay._sign(params).signature });
    return (await api('GET', `/api/payments/vnpay-ipn?${query}`, undefined, null)).body.RspCode;
  };
  const newInvoice = () => M.Invoice.create({ total_amount: 100000, status: 'Unpaid' });
  const pendingOf = (invoice) => M.Unmatched.findOne({ invoice_id: invoice._id }).lean();

  // Khớp: ghi thẳng, gọi lại không ghi lần 2
  const ok = await newInvoice();
  const okRef = vnpay.buildTxnRef(ok._id);
  assert.equal(await ipn(okRef, 100000), '00');
  assert.equal(await ipn(okRef, 100000), '02');
  assert.equal((await M.Invoice.findById(ok._id)).status, 'Paid');
  assert.equal(await M.Payment.countDocuments({ invoice_id: ok._id }), 1);
  assert.equal(await pendingOf(ok), null);

  // Đã trả đủ bằng khoản khác: giữ lại, không gắn được, đánh dấu hoàn tiền
  assert.equal(await ipn(vnpay.buildTxnRef(ok._id), 100000), '02');
  const extra = await pendingOf(ok);
  assert.equal(extra.amount, 100000);
  assert.ok(await M.Notification.exists({ type: 'payment_unmatched', related_id: extra._id }));
  assert.equal((await api('PUT', `/api/payments/unmatched/${extra._id}`, { status: 'attached' })).status, 400);
  assert.equal((await api('PUT', `/api/payments/unmatched/${extra._id}`, { status: 'refunded' })).status, 200);
  assert.equal((await api('PUT', `/api/payments/unmatched/${extra._id}`, { status: 'refunded' })).status, 409);

  // Tổng tiền tăng sau khi tạo link: giữ lại một lần, gắn vào hóa đơn thành trả một phần
  const raised = await newInvoice();
  const raisedRef = vnpay.buildTxnRef(raised._id);
  await M.Invoice.updateOne({ _id: raised._id }, { total_amount: 150000 });
  assert.equal(await ipn(raisedRef, 100000), '04');
  assert.equal(await ipn(raisedRef, 100000), '02');
  assert.equal(await M.Payment.countDocuments({ invoice_id: raised._id }), 0);
  const list = await api('GET', '/api/payments/unmatched');
  assert.deepEqual(list.body.map((p) => p.vnp_txn_ref), [raisedRef]);
  assert.equal((await api('PUT', `/api/payments/unmatched/${list.body[0]._id}`, { status: 'attached' })).status, 200);
  assert.equal((await M.Invoice.findById(raised._id)).status, 'Partial');

  // Hóa đơn đã xóa hoặc không còn: vẫn giữ tiền
  const deleted = await newInvoice();
  await M.Invoice.updateOne({ _id: deleted._id }, { disabled: true });
  assert.equal(await ipn(vnpay.buildTxnRef(deleted._id), 100000), '01');
  assert.ok(await pendingOf(deleted));
  const gone = new mongoose.Types.ObjectId();
  assert.equal(await ipn(vnpay.buildTxnRef(gone), 100000), '01');
  assert.ok(await pendingOf({ _id: gone }));

  // Giao dịch thất bại: không giữ gì
  const failed = await newInvoice();
  assert.equal(await ipn(vnpay.buildTxnRef(failed._id), 100000, '24'), '00');
  assert.equal(await pendingOf(failed), null);
});

test('khóa đăng nhập sau 5 lần sai, quên mật khẩu tối đa 3 lần', { skip }, async () => {
  const login = (username, password) => api('POST', '/api/auth/login', { username, password }, null);

  // Đăng nhập đúng xóa bộ đếm
  for (let i = 0; i < 4; i++) assert.equal((await login('admin', 'sai')).status, 401);
  assert.equal((await login('admin', 'dung-mat-khau')).status, 200);

  // Gửi song song cũng chỉ lọt đúng 5 lần
  const burst = await Promise.all(Array.from({ length: 12 }, () => login('admin', 'sai')));
  assert.equal(burst.filter((r) => r.status === 401).length, 5);
  const locked = await login('admin', 'dung-mat-khau');
  assert.equal(locked.status, 429);
  assert.match(locked.body.message, /15 phút/);
  assert.equal((await login('nguoi-khac', 'sai')).status, 401);

  // Hết hạn thì đăng nhập lại được
  await M.LoginAttempt.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
  assert.equal((await login('admin', 'dung-mat-khau')).status, 200);

  const forgot = () => api('POST', '/api/auth/forgot-password', { username: 'admin', email: 'a@b.c' }, null);
  assert.deepEqual([(await forgot()).status, (await forgot()).status, (await forgot()).status], [200, 200, 200]);
  assert.equal((await forgot()).status, 429);
});

test('production thiếu FIELD_ENCRYPTION_KEY thì không khởi động', async () => {
  const { resetFieldKeyCache } = await import('../src/utils/crypto-field.js');
  const connectDB = (await import('../src/config/db.js')).default;
  const { FIELD_ENCRYPTION_KEY, NODE_ENV } = process.env;
  try {
    delete process.env.FIELD_ENCRYPTION_KEY;
    process.env.NODE_ENV = 'production';
    resetFieldKeyCache();
    await assert.rejects(connectDB(), /FIELD_ENCRYPTION_KEY/);
  } finally {
    process.env.FIELD_ENCRYPTION_KEY = FIELD_ENCRYPTION_KEY;
    if (NODE_ENV === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = NODE_ENV;
    resetFieldKeyCache();
  }
});
