"use client";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  Card,
  Avatar,
  Typography,
  Divider,
  Spin,
  message,
  Button,
  Form,
  Input,
  Modal,
  DatePicker,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  IdcardOutlined,
  GiftOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";
import UsersService from "@/lib/services/usersService";
import AuthService from "@/lib/services/authService";

const { Text } = Typography;


export default function ProfilePage() {
  const [data, setData] = useState<{ user?: any; employee?: any } | null>(null);
  const [loading, setLoading] = useState(true);
  const [changingPassword, setChangingPassword] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm] = Form.useForm();
  const router = useRouter();

  // TỰ VIẾT
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Get user data from sessionStorage instead of API to maintain per-tab sessions
        const userData = sessionStorage.getItem("user") || localStorage.getItem("user");
        if (!userData) throw new Error("Chưa đăng nhập");
        const me = JSON.parse(userData);

        const userId = me.id || me._id;
        if (!userId) throw new Error("Không tìm thấy ID người dùng");

        const result = await UsersService.getByUserId(userId);
        setData(result);
      } catch (err: any) {
        console.error(err);
        message.error(err.message || "Không thể tải thông tin tài khoản");
        router.push("/auth/login");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  if (loading)
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Spin size="large" />
      </div>
    );

  if (!data)
    return (
      <div className="w-full h-screen flex justify-center items-center">
        Không có thông tin người dùng
      </div>
    );
  // 

  const { user, employee } = data;
  const userId = user?._id || user?.id;
  const isAdmin = (user?.role || "").toLowerCase() === "admin";
  const canSelfChangePassword = !!userId && !isAdmin;

  const handleSubmitChangePassword = async (values: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    if (!userId) return;
    if (values.newPassword !== values.confirmPassword) {
      message.error("Mật khẩu mới và xác nhận không khớp");
      return;
    }
    try {
      setChangingPassword(true);
      await AuthService.changePassword(userId, {
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      message.success("Đổi mật khẩu thành công");
      form.resetFields();
      setIsModalOpen(false);
    } catch (error: any) {
      message.error(error.message || "Không thể đổi mật khẩu");
    } finally {
      setChangingPassword(false);
    }
  };

  // TỰ VIẾT
  const openEditModal = () => {
    editForm.setFieldsValue({
      dob: data.employee?.dob ? dayjs(data.employee.dob) : null,
      email: data.employee?.email || user?.email || "",
      phone: data.employee?.phone || "",
    });
    setIsEditModalOpen(true);
  };
  // 
  const handleSubmitEditProfile = async (values: any) => {
    try {
      const userId = user?._id || user?.id;
      if (!userId) throw new Error("Không tìm thấy user id");
      const payload: any = {};
      if (values.dob) payload.dob = dayjs(values.dob).format("YYYY-MM-DD");
      if (values.email !== undefined) payload.email = values.email;
      if (values.phone !== undefined) payload.phone = values.phone;
      await UsersService.updateAccount(userId, payload);
      const refreshed = await UsersService.getByUserId(userId);
      setData(refreshed);
      message.success("Cập nhật thông tin cá nhân thành công");
      setIsEditModalOpen(false);
    } catch (err: any) {
      console.error("Update profile failed:", err);
      message.error(err.message || "Cập nhật thất bại");
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <Card>
        <div className="mb-6 flex flex-wrap items-center gap-4 border-b pb-6">
          <Avatar size={72} className="!bg-primary" icon={<UserOutlined />} />
          <div className="min-w-0">
            <h1 className="text-headline">{employee?.fullname || user?.username}</h1>
            <p className="text-muted-foreground">{employee?.position || user?.role || "Nhân viên"}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {[
            { icon: <IdcardOutlined />, label: "Mã nhân viên", value: employee?._id, mono: true },
            { icon: <UserOutlined />, label: "Tài khoản", value: user?.username },
            { icon: <MailOutlined />, label: "Email", value: employee?.email || user?.email },
            { icon: <PhoneOutlined />, label: "Điện thoại", value: employee?.phone },
            { icon: <GiftOutlined />, label: "Ngày sinh", value: employee?.dob && new Date(employee.dob).toLocaleDateString("vi-VN") },
            { icon: <CalendarOutlined />, label: "Ngày tạo", value: user?.created_at && new Date(user.created_at).toLocaleDateString("vi-VN") },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-xl text-primary">
                {item.icon}
              </span>
              <div className="min-w-0">
                <div className="text-sm text-muted-foreground">{item.label}</div>
                <div className={`break-words font-semibold ${item.mono ? "font-mono text-sm" : ""}`}>{item.value || "-"}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-end gap-2">
          <Button onClick={() => {
            openEditModal();
          }}>
            Chỉnh sửa thông tin
          </Button>
          {canSelfChangePassword && (
            <Button type="primary" onClick={() => setIsModalOpen(true)}>
              Đổi mật khẩu
            </Button>
          )}
        </div>

        {canSelfChangePassword && (
          <>
            <Modal
              title="Đổi mật khẩu"
              open={isModalOpen}
              footer={null}
              destroyOnHidden
              onCancel={() => {
                setIsModalOpen(false);
                form.resetFields();
              }}
            >
              <Form
                layout="vertical"
                form={form}
                onFinish={handleSubmitChangePassword}
              >
                <Form.Item
                  label="Mật khẩu hiện tại"
                  name="oldPassword"
                  rules={[{ required: true, message: "Nhập mật khẩu hiện tại" }]}
                >
                  <Input.Password placeholder="Nhập mật khẩu hiện tại" />
                </Form.Item>
                <Form.Item
                  label="Mật khẩu mới"
                  name="newPassword"
                  rules={[
                    { required: true, message: "Nhập mật khẩu mới" },
                    { min: 6, message: "Mật khẩu cần ít nhất 6 ký tự" },
                  ]}
                >
                  <Input.Password placeholder="Nhập mật khẩu mới" />
                </Form.Item>
                <Form.Item
                  label="Xác nhận mật khẩu mới"
                  name="confirmPassword"
                  dependencies={["newPassword"]}
                  rules={[{ required: true, message: "Xác nhận mật khẩu mới" }]}
                >
                  <Input.Password placeholder="Nhập lại mật khẩu mới" />
                </Form.Item>
                <div className="text-right">
                  <Button
                    className="mr-2"
                    onClick={() => {
                      setIsModalOpen(false);
                      form.resetFields();
                    }}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={changingPassword}
                  >
                    Xác nhận
                  </Button>
                </div>
              </Form>
            </Modal>
          </>
        )}

        <Modal
          title="Chỉnh sửa thông tin cá nhân"
          open={isEditModalOpen}
          onCancel={() => {
            setIsEditModalOpen(false);
            editForm.resetFields();
          }}
          footer={null}
          destroyOnHidden
        >
          <Form layout="vertical" form={editForm} onFinish={handleSubmitEditProfile}>
            <Form.Item label="Email" name="email" rules={[{ type: "email", message: "Email không hợp lệ" }]}>
              <Input />
            </Form.Item>
            <Form.Item label="Số điện thoại" name="phone">
              <Input />
            </Form.Item>
            <Form.Item label="Ngày sinh" name="dob">
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
            <div className="text-right">
              <Button className="mr-2" onClick={() => { setIsEditModalOpen(false); editForm.resetFields(); }}>
                Hủy
              </Button>
              <Button type="primary" htmlType="submit">
                Lưu
              </Button>
            </div>
          </Form>
        </Modal>

        <Divider className="border-gray-200 mt-6" />
        <div className="text-center text-gray-500 text-sm">
          <Text type="secondary">
            Thông tin tài khoản được cập nhật lần cuối:{" "}
            {user?.updated_at
              ? new Date(user.updated_at).toLocaleDateString("vi-VN")
              : "-"}
          </Text>
        </div>
      </Card>
    </div>
  );
}
