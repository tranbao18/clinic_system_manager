import EmployeeDAO from '../dao/employee.dao.js';
import UserDAO from '../dao/user.dao.js';
import AppointmentDAO from '../dao/appointment.dao.js';
import PayrollDAO from '../dao/payroll.dao.js';
import MedicalRecordDAO from '../dao/medical-record.dao.js';

const httpError = (status, message) => Object.assign(new Error(message), { status });

class EmployeeService {
  // Chỉ ẩn nhân viên và khóa tài khoản. Bệnh án, lịch hẹn, bảng lương là hồ sơ của phòng khám nên giữ nguyên.
  async remove(employeeId) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const upcoming = await AppointmentDAO.model.countDocuments({
      doctor_id: employeeId,
      disabled: false,
      status: 'Scheduled',
      appointment_date: { $gte: startOfToday },
    });
    if (upcoming > 0) {
      throw httpError(409, `Nhân viên còn ${upcoming} lịch hẹn sắp tới. Hãy chuyển cho bác sĩ khác hoặc hủy các lịch này trước khi xóa.`);
    }

    const employee = await EmployeeDAO.delete(employeeId);
    if (!employee) throw httpError(404, 'Không tìm thấy nhân viên');
    await UserDAO.model.updateMany({ employee_id: employeeId }, { disabled: true });
    return employee;
  }

  async hardDelete(employeeId) {
    const employee = await EmployeeDAO.findById(employeeId);
    if (!employee) throw httpError(404, 'Không tìm thấy nhân viên');
    if (!employee.disabled) throw httpError(400, 'Chỉ có thể xóa vĩnh viễn nhân viên đã nằm trong thùng rác');

    // Tính cả bản ghi đang ẩn: xóa nhân viên sẽ làm chúng mất tên người phụ trách
    const [records, appointments, payrolls] = await Promise.all([
      MedicalRecordDAO.model.countDocuments({ doctor_id: employeeId }),
      AppointmentDAO.model.countDocuments({ doctor_id: employeeId }),
      PayrollDAO.model.countDocuments({ $or: [{ employee_id: employeeId }, { accountant_id: employeeId }] }),
    ]);
    if (records || appointments || payrolls) {
      throw httpError(409, `Không thể xóa vĩnh viễn: nhân viên còn ${records} bệnh án, ${appointments} lịch hẹn, ${payrolls} bảng lương.`);
    }

    await UserDAO.model.deleteMany({ employee_id: employeeId });
    return EmployeeDAO.hardDelete(employeeId);
  }

  async restore(employeeId) {
    const employee = await EmployeeDAO.restore(employeeId);
    if (!employee) throw httpError(404, 'Không tìm thấy nhân viên');
    await UserDAO.model.updateMany({ employee_id: employeeId }, { disabled: false });
    return employee;
  }
}

export default new EmployeeService();
