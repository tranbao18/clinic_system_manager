// KẾ THỪA
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Modal, notification } from "antd";
import { CalendarOutlined, MedicineBoxOutlined, TeamOutlined } from "@ant-design/icons";

const LABEL = "mb-1.5 block text-sm font-semibold";

export default function LoginPage() {
  const [username, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [api, contextHolder] = notification.useNotification();

  const [forgotPasswordModalVisible, setForgotPasswordModalVisible] = useState(false);
  const [forgotUsername, setForgotUsername] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      api.warning({
        message: "Thiếu thông tin",
        description: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu",
      });
      return;
    }

    setLoading(true);
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        api.error({
          message: "Đăng nhập thất bại",
          description: data.error || "Tên đăng nhập hoặc mật khẩu không đúng",
        });
        return;
      }

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));

      api.success({
        message: "Đăng nhập thành công",
        description: `Xin chào ${data.user.username}, chào mừng bạn quay lại hệ thống!`,
      });

      router.push("/dashboard");
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      api.error({
        message: "Lỗi hệ thống",
        description: error.message || "Có lỗi xảy ra khi đăng nhập",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotUsername || !forgotEmail) {
      api.warning({
        message: "Thiếu thông tin",
        description: "Vui lòng nhập đầy đủ tên đăng nhập và email",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(forgotEmail)) {
      api.warning({
        message: "Email không hợp lệ",
        description: "Vui lòng nhập địa chỉ email đúng định dạng",
      });
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: forgotUsername, email: forgotEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        api.error({
          message: "Không thể gửi email",
          description: data.error || "Có lỗi xảy ra khi gửi email khôi phục mật khẩu",
        });
        return;
      }

      api.success({
        message: "Email đã được gửi",
        description: "Vui lòng kiểm tra hộp thư để nhận hướng dẫn khôi phục mật khẩu",
      });

      setForgotPasswordModalVisible(false);
      setForgotUsername("");
      setForgotEmail("");

    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      api.error({
        message: "Lỗi hệ thống",
        description: error.message || "Có lỗi xảy ra khi gửi yêu cầu",
      });
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotPasswordModalClose = () => {
    setForgotPasswordModalVisible(false);
    setForgotUsername("");
    setForgotEmail("");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      {contextHolder}

      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border bg-white shadow-lg md:grid-cols-2">
        <section className="hidden flex-col justify-between gap-10 bg-primary p-10 text-white md:flex">
          <div>
            <p className="font-heading text-subhead">Phòng Khám Bảo Phát</p>
            <p>Quản lý phòng khám & thuốc</p>
          </div>
          <p className="font-heading text-headline">
            Hồ sơ bệnh nhân, lịch khám và kho thuốc ở cùng một nơi.
          </p>
          <ul className="space-y-3">
            <li className="flex items-center gap-3"><TeamOutlined /> Hồ sơ và tiền sử bệnh nhân</li>
            <li className="flex items-center gap-3"><CalendarOutlined /> Lịch hẹn và lịch trực</li>
            <li className="flex items-center gap-3"><MedicineBoxOutlined /> Kho thuốc và hóa đơn</li>
          </ul>
        </section>

        <section className="p-6 sm:p-10">
          <img src="/logo_phong_kham.png" alt="Logo Phòng khám Bảo Phát" className="mb-6 h-14 w-14 object-contain" />
          <h1 className="text-headline">Đăng nhập hệ thống</h1>
          <p className="mb-8 text-muted-foreground">Nhập tài khoản phòng khám để tiếp tục</p>

          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}
          >
            <div>
              <label htmlFor="username" className={LABEL}>
                Tên đăng nhập <span className="text-destructive">*</span>
              </label>
              <Input
                id="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="password" className={LABEL}>
                Mật khẩu <span className="text-destructive">*</span>
              </label>
              <Input.Password
                id="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button type="primary" htmlType="submit" size="large" block loading={loading}>
              Đăng nhập
            </Button>
          </form>

          <Button type="link" block className="mt-2" onClick={() => setForgotPasswordModalVisible(true)}>
            Quên mật khẩu?
          </Button>
        </section>
      </div>

      <Modal
        title="Quên mật khẩu"
        open={forgotPasswordModalVisible}
        onCancel={handleForgotPasswordModalClose}
        footer={null}
        centered
        width={440}
      >
        <p className="mb-6 text-muted-foreground">
          Nhập tên đăng nhập và email của bạn để nhận hướng dẫn khôi phục mật khẩu.
        </p>
        <form
          className="space-y-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            handleForgotPassword();
          }}
        >
          <div>
            <label htmlFor="forgot-username" className={LABEL}>
              Tên đăng nhập <span className="text-destructive">*</span>
            </label>
            <Input
              id="forgot-username"
              value={forgotUsername}
              onChange={(e) => setForgotUsername(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="forgot-email" className={LABEL}>
              Địa chỉ email <span className="text-destructive">*</span>
            </label>
            <Input
              id="forgot-email"
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={handleForgotPasswordModalClose}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={forgotLoading}>
              Gửi yêu cầu
            </Button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
