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
import CommandPalette from "./CommandPalette";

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

export default function Header({ children }: { children?: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<{ username?: string; role?: string } | null>(null);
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
    <AntHeader className="sticky top-0 z-10 !bg-white/80 backdrop-blur flex items-center gap-2 border-b max-md:!px-3 md:!px-5">
      {children}
      <CommandPalette role={user?.role || ""} />
      <div className="ml-auto flex items-center gap-4">
        <NotificationBell />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Menu tài khoản"
              className="flex min-h-[38px] items-center gap-2 rounded-md px-2 text-base hover:bg-muted"
            >
              <Avatar size={28} className="!bg-foreground" icon={<UserOutlined />} />
              <span className="font-medium">{user?.username || "Tài khoản"}</span>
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
