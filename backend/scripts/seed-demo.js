// Tạo tài khoản demo (vai trò Bác sĩ) và dữ liệu mẫu để giới thiệu hệ thống. Chạy từ thư mục backend:
//   node scripts/seed-demo.js <mật_khẩu_demo>     (>= 8 ký tự)
// Cần MONGO_URI và MONGO_DB_NAME trong .env. Nếu .env có FIELD_ENCRYPTION_KEY thì phải giống hệt khóa backend đang dùng.
// Chạy lại an toàn: không tạo trùng, chỉ đặt lại mật khẩu demo và dời lịch hẹn/ca trực mẫu về quanh ngày hôm nay.
// Tên, số điện thoại, địa chỉ đều là giả.
import 'dotenv/config';
import '../src/config/timezone.js';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import moment from 'moment';
import User from '../src/models/user.model.js';
import Employee from '../src/models/employee.model.js';
import Patient from '../src/models/patient.model.js';
import Medicine from '../src/models/medicine.model.js';
import MedicineImport from '../src/models/medicine-import.model.js';
import Appointment from '../src/models/appointment.model.js';
import MedicalRecord from '../src/models/medical-record.model.js';
import Invoice from '../src/models/invoice.model.js';
import Payment from '../src/models/payment.model.js';

const USERNAME = 'demo';
const ROLE = 'Doctor';

// _id cố định cho từng bản ghi mẫu -> chạy lại không tạo trùng
const demoId = (group, n) =>
  new mongoose.Types.ObjectId(`de300000000000000000${String(group).padStart(2, '0')}${String(n).padStart(2, '0')}`);
const DOCTOR_ID = demoId(1, 1);
const patientId = (n) => demoId(2, n);
const medicineId = (n) => demoId(3, n);
const importId = (n) => demoId(4, n);
const appointmentId = (n) => demoId(5, n);
const recordId = (n) => demoId(6, n);
const invoiceId = (n) => demoId(7, n);

const at = (dayOffset, time) => moment(`${moment().add(dayOffset, 'days').format('YYYY-MM-DD')} ${time}`, 'YYYY-MM-DD HH:mm').toDate();

const PATIENTS = [
  ['Nguyễn Văn An', '1985-03-12', 'Male', '12 Đường Mẫu, Quận 1, TP.HCM', [{ khoa: 'Tim mạch', description: 'Tăng huyết áp, điều trị từ năm 2020' }]],
  ['Trần Thị Bích', '1992-07-25', 'Female', '34 Đường Mẫu, Quận 3, TP.HCM', [{ khoa: 'Dị ứng', description: 'Viêm mũi dị ứng theo mùa' }]],
  ['Lê Hoàng Cường', '1978-11-02', 'Male', '56 Đường Mẫu, Quận 5, TP.HCM', [{ khoa: 'Tiêu hóa', description: 'Viêm dạ dày mạn tính' }]],
  ['Phạm Thị Dung', '2001-01-18', 'Female', '78 Đường Mẫu, Quận 7, TP.HCM', []],
  ['Hoàng Minh Đức', '1965-09-30', 'Male', '90 Đường Mẫu, TP. Thủ Đức, TP.HCM', [{ khoa: 'Nội tiết', description: 'Đái tháo đường type 2' }]],
  ['Vũ Thị Hạnh', '1988-05-14', 'Female', '11 Đường Mẫu, Bình Thạnh, TP.HCM', []],
  ['Đặng Quốc Huy', '2015-12-05', 'Male', '22 Đường Mẫu, Gò Vấp, TP.HCM', []],
  ['Bùi Ngọc Lan', '1996-08-21', 'Female', '33 Đường Mẫu, Tân Bình, TP.HCM', []],
];

// [tên, nhóm, đơn vị, giá bán, số lượng nhập, giá nhập]
const MEDICINES = [
  ['Paracetamol 500mg', ['Giảm đau', 'Hạ sốt'], 'Viên', 1000, 1000, 600],
  ['Ibuprofen 400mg', ['Giảm đau', 'Kháng viêm'], 'Viên', 2000, 500, 1200],
  ['Amoxicillin 500mg', ['Kháng sinh'], 'Viên', 2500, 600, 1500],
  ['Cetirizine 10mg', ['Chống dị ứng'], 'Viên', 1500, 400, 800],
  ['Omeprazole 20mg', ['Dạ dày'], 'Viên', 3000, 500, 1800],
  ['Amlodipine 5mg', ['Tim mạch'], 'Viên', 2000, 600, 1100],
  ['Metformin 500mg', ['Tiểu đường'], 'Viên', 1800, 800, 1000],
  ['Vitamin C 500mg', ['Vitamin'], 'Viên', 1200, 700, 600],
  ['Oresol', ['Bù nước', 'Điện giải'], 'Gói', 3500, 300, 2000],
  ['Nước muối sinh lý 0.9%', ['Vệ sinh mũi họng'], 'Chai', 8000, 200, 5000],
];

// [bệnh nhân, lệch ngày so với hôm nay, giờ, trạng thái, lý do]
const APPOINTMENTS = [
  [1, -2, '09:00', 'Completed', 'Tái khám huyết áp'],
  [2, -1, '08:30', 'Completed', 'Hắt hơi, sổ mũi kéo dài'],
  [3, -1, '14:00', 'Completed', 'Đau vùng thượng vị'],
  [4, 0, '09:30', 'Scheduled', 'Sốt nhẹ, đau họng'],
  [5, 0, '15:00', 'Scheduled', 'Kiểm tra đường huyết định kỳ'],
  [6, 1, '10:00', 'Scheduled', 'Khám sức khỏe tổng quát'],
];

// Bệnh án thứ n thuộc lịch hẹn thứ n; prescriptions: [thuốc, số lượng, liều dùng]
const RECORDS = [
  ['Tăng huyết áp độ 1', 'Uống thuốc đều, giảm muối, tập thể dục nhẹ', 'Tái khám sau 30 ngày',
    [[6, 30, '1 viên/ngày, uống buổi sáng']]],
  ['Viêm mũi dị ứng', 'Dùng thuốc kháng dị ứng, rửa mũi hằng ngày', 'Tránh khói bụi, phấn hoa',
    [[4, 10, '1 viên/ngày, uống buổi tối'], [10, 2, 'Rửa mũi 2 lần/ngày']]],
  ['Viêm dạ dày', 'Dùng thuốc ức chế acid, ăn đúng giờ', 'Tránh rượu bia, đồ cay nóng',
    [[5, 28, '1 viên x 2 lần/ngày, trước ăn 30 phút']]],
];

// Hóa đơn thứ n thuộc bệnh án thứ n; bệnh án 3 chưa có hóa đơn để người xem thử chức năng tạo hóa đơn
const INVOICE_PAID = [true, false];

const prescriptionsOf = (n) => RECORDS[n - 1][3];
const invoiceTotal = (n) => prescriptionsOf(n).reduce((sum, [m, qty]) => sum + MEDICINES[m - 1][3] * qty, 0);
const invoicedQuantity = (m) =>
  INVOICE_PAID.flatMap((_, i) => prescriptionsOf(i + 1)).reduce((sum, [id, qty]) => sum + (id === m ? qty : 0), 0);

// Chưa có thì tạo; đã có thì chỉ cập nhật các field trong `refresh`, giữ nguyên phần người xem đã sửa
async function ensure(Model, _id, data, refresh) {
  if (await Model.exists({ _id })) {
    if (refresh) await Model.findByIdAndUpdate(_id, refresh, { runValidators: true });
    return;
  }
  await Model.create({ _id, ...data, ...refresh });
}

async function seedAccount(password) {
  const user = await User.findOne({ username: USERNAME });
  if (user && String(user.employee_id) !== String(DOCTOR_ID)) {
    throw new Error(`Username "${USERNAME}" đã thuộc một tài khoản khác, không ghi đè`);
  }

  await ensure(Employee, DOCTOR_ID, {
    fullname: 'Nguyễn Minh Demo',
    dob: '1985-06-15',
    gender: 'Male',
    phone: '0900000100',
    address: '1 Đường Mẫu, Quận 1, TP.HCM',
    position: 'Bác sĩ', // màn hình lịch hẹn lọc bác sĩ theo đúng chuỗi này
    specialization: 'Nội tổng quát',
    basic_salary: 20000000,
  }, {
    disabled: false,
    shift_schedule: [-2, -1, 0, 1, 2].map((d) => ({ date: moment().add(d, 'days').format('YYYY-MM-DD'), start: '08:00', end: '17:00' })),
  });

  const account = user || new User({ username: USERNAME, employee_id: DOCTOR_ID });
  account.set({ password_hash: await bcrypt.hash(password, 10), role: ROLE, disabled: false });
  await account.save();
}

async function seedData() {
  for (const [i, [fullname, dob, gender, address, medical_history]] of PATIENTS.entries()) {
    const n = i + 1;
    await ensure(Patient, patientId(n), {
      fullname, dob, gender, address, medical_history,
      phone: `09000000${String(n).padStart(2, '0')}`,
      email: `benhnhan${n}@example.com`,
    });
  }

  for (const [i, [name, category, unit, price, quantity, unit_price]] of MEDICINES.entries()) {
    const n = i + 1;
    await ensure(Medicine, medicineId(n), { name, category, unit, price });
    await ensure(MedicineImport, importId(n), {
      medicine_id: medicineId(n),
      supplier: 'Công ty Dược Mẫu',
      batchcode: `DEMO-${String(n).padStart(3, '0')}`,
      quantity,
      remaining: quantity - invoicedQuantity(n),
      unit_price,
      import_date: at(-30, '09:00'),
      expiry_date: at(730, '00:00'),
      imported_by: DOCTOR_ID,
    });
  }

  for (const [i, [patient, day, time, status, reason]] of APPOINTMENTS.entries()) {
    await ensure(Appointment, appointmentId(i + 1),
      { patient_id: patientId(patient), doctor_id: DOCTOR_ID, status, reason },
      { appointment_date: at(day, time) });
  }

  for (const [i, [diagnosis, treatment, notes, prescriptions]] of RECORDS.entries()) {
    const n = i + 1;
    const [patient, day, time] = APPOINTMENTS[i];
    const examined = at(day, time);
    await ensure(MedicalRecord, recordId(n), {
      appointment_id: appointmentId(n),
      patient_id: patientId(patient),
      doctor_id: DOCTOR_ID,
      diagnosis, treatment, notes,
      prescriptions: prescriptions.map(([m, quantity, dosage]) => ({ medicine_id: medicineId(m), quantity, dosage })),
    }, { created_at: examined });
  }

  for (const [i, paid] of INVOICE_PAID.entries()) {
    const n = i + 1;
    const [patient, day, time] = APPOINTMENTS[i];
    const issued = at(day, time);
    await ensure(Invoice, invoiceId(n), {
      patient_id: patientId(patient),
      appointment_id: appointmentId(n),
      total_amount: invoiceTotal(n),
      status: paid ? 'Paid' : 'Unpaid',
      // Khớp với `remaining` của lô thuốc ở trên -> xóa hóa đơn vẫn hoàn kho đúng
      stock_deductions: prescriptionsOf(n).map(([m, quantity]) => ({ import_id: importId(m), medicine_id: medicineId(m), quantity })),
    }, { created_at: issued });
    if (paid) {
      await ensure(Payment, demoId(8, n), { invoice_id: invoiceId(n), method: 'Cash', amount: invoiceTotal(n) }, { date: issued });
    }
  }
}

async function main() {
  const password = process.argv[2];
  if (!password || password.length < 8) {
    throw new Error('Cần truyền mật khẩu demo (>= 8 ký tự): node scripts/seed-demo.js <mật_khẩu>');
  }
  if (!process.env.MONGO_URI || !process.env.MONGO_DB_NAME) {
    throw new Error('MONGO_URI và MONGO_DB_NAME phải được cấu hình trong .env');
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB_NAME });
  try {
    await seedAccount(password);
    await seedData();

    // Đếm lại từ DB để chắc chắn dữ liệu mẫu đã đủ
    const expected = [
      ['Bệnh nhân', Patient, PATIENTS.map((_, i) => patientId(i + 1))],
      ['Thuốc', Medicine, MEDICINES.map((_, i) => medicineId(i + 1))],
      ['Lô nhập thuốc', MedicineImport, MEDICINES.map((_, i) => importId(i + 1))],
      ['Lịch hẹn', Appointment, APPOINTMENTS.map((_, i) => appointmentId(i + 1))],
      ['Bệnh án', MedicalRecord, RECORDS.map((_, i) => recordId(i + 1))],
      ['Hóa đơn', Invoice, INVOICE_PAID.map((_, i) => invoiceId(i + 1))],
    ];
    console.log(`Tài khoản demo sẵn sàng. Username: ${USERNAME}, vai trò: ${ROLE}`);
    for (const [label, Model, ids] of expected) {
      const count = await Model.countDocuments({ _id: { $in: ids } });
      console.log(`  ${label}: ${count}`);
      if (count !== ids.length) throw new Error(`Thiếu dữ liệu mẫu: ${label} ${count}/${ids.length}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  // Chỉ in message, và che URI vì lỗi kết nối có thể chứa nó
  const uri = process.env.MONGO_URI;
  console.error('Lỗi:', uri ? String(err.message).replaceAll(uri, '<MONGO_URI>') : err.message);
  process.exitCode = 1;
});
