// KẾ THỪA
"use client";

import { Layout } from "antd";
import { Avatar } from "antd";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";
import { UserOutlined } from "@ant-design/icons";
import AuthService from "@/lib/services/authService";
import { clearAllTokens } from "@/lib/authHeaderClient";
import NotificationBell from "./NotificationBell";

const { Header: AntHeader } = Layout;

/**
 * Đăng xuất đầy đủ: thu hồi token ở backend + hủy cookie iron-session (qua /api/auth/logout),
 * rồi xóa token phía trình duyệt. Dùng chung cho Header và Navbar.
 */
export async function logoutSession(): Promise<void> {
  try {
    await AuthService.logout();
  } catch (err) {
    console.error("Logout failed", err);
  } finally {
    clearAllTokens();
  }
}

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<{ username?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Get user data from sessionStorage instead of API to maintain per-tab sessions
        const userData = sessionStorage.getItem("user") || localStorage.getItem("user");
        if (!userData) {
          throw new Error("Chưa đăng nhập");
        }
        const data = JSON.parse(userData);
        setUser(data);
      } catch (err) {
        console.error(err);
        router.push("/auth/login");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [router]);

  const handleLogout = async () => {
    await logoutSession();
    router.push("/auth/login");
  };

  if (loading) return null;

  return (
    <AntHeader className="sticky top-0 z-10 flex items-center justify-end border-b">
      <div className="flex items-center gap-4">
        <NotificationBell />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Menu tài khoản"
              className="flex min-h-[44px] items-center gap-2 rounded-lg px-2 leading-normal hover:bg-primary-50"
            >
              <Avatar size={36} className="!bg-primary" icon={<UserOutlined />} />
              <span className="font-semibold">{user?.username || "Tài khoản"}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => router.push("/dashboard/profile")}>
              Hồ sơ cá nhân
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>Đăng xuất</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </AntHeader>
  );
}
