// KẾ THỪA
import { SessionOptions } from "iron-session";

export interface SessionData {
  user?: {
    _id: string;
    username: string;
    role: string;
    token?: string;
    employee_id?: string;
  };
}

export const sessionOptions: SessionOptions = {
  cookieName: "clinic_session",
  // getter: chỉ kiểm tra khi thật sự dùng cookie, để `next build` không cần khóa
  get password() {
    const secret = process.env.SESSION_SECRET;
    if (secret) return secret;
    if (process.env.NODE_ENV === "production") {
      throw new Error("Máy chủ chưa cấu hình SESSION_SECRET");
    }
    return "complex_password_for_dev_please_change_me";
  },
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // ✅ để cookie được gửi giữa các route
    httpOnly: true,
  },
};
