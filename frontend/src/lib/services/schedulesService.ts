export interface ShiftSchedule {
    employee_id: string;
    employee_name: string;
    employee_position?: string; // Position của nhân viên
    shift_schedule: any; // Mixed type - có thể là object, array, hoặc bất kỳ cấu trúc nào
}

export interface ScheduleItem {
    date: string;
    start: string;
    end: string;
}

import { getSafeAuthHeaders } from "@/lib/authHeaderClient";

async function getSafeHeaders() {
    return getSafeAuthHeaders();
}

// Đọc body lỗi một lần; body không phải JSON vẫn ra thông báo dễ hiểu
async function buildError(res: Response, fallback: string): Promise<Error> {
    let message = fallback;
    try {
        const text = await res.text();
        const body = text ? JSON.parse(text) : null;
        if (body && typeof body === "object") message = body.error || body.message || fallback;
    } catch {
        // giữ thông báo mặc định
    }
    const err = new Error(message);
    (err as any).status = res.status;
    return err;
}

const SchedulesService = {
    // Lỗi được ném ra để trang phân biệt "không tải được" với "chưa có lịch"
    async getAll(): Promise<ShiftSchedule[]> {
        const res = await fetch("/api/schedules", {
            cache: "no-store",
            headers: await getSafeHeaders(),
        });
        if (!res.ok) throw await buildError(res, "Không thể tải lịch trực");
        const data = await res.json();
        return Array.isArray(data) ? data : [data];
    },

    async getByEmployeeId(employee_id: string): Promise<ShiftSchedule | null> {
        try {
            const headers = await getSafeHeaders();
            const res = await fetch(`/api/schedules/${employee_id}`, {
                cache: "no-store",
                headers,
            });

            if (!res.ok) {
                throw new Error(`Failed to fetch schedule: ${res.status}`);
            }

            const data = await res.json();
            return Array.isArray(data) ? data[0] : data;
        } catch (error: any) {
            console.error("❌ getScheduleByEmployeeId errors:", error?.message || error);
            return null;
        }
    },

    // Chỉ gửi đúng ca cần đổi: { shift } = thêm, { original, shift } = sửa, { original } = xóa.
    // Backend tự ghép vào lịch hiện có nên không ghi đè các ca khác.
    async changeShift(
        employee_id: string,
        change: { original?: ScheduleItem; shift?: ScheduleItem }
    ): Promise<ShiftSchedule> {
        const res = await fetch(`/api/schedules/${employee_id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", ...(await getSafeHeaders()) },
            body: JSON.stringify(change),
        });
        if (!res.ok) throw await buildError(res, "Không thể lưu lịch trực");
        return res.json();
    },
};

export default SchedulesService;

