// KẾ THỪA
"use client";

import { Layout, Menu } from "antd";
import { LogoutOutlined, MenuOutlined } from "@ant-design/icons";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getMenuByRole } from "@/lib/menu";
import { logoutSession } from "./Header";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const { Sider } = Layout;

function NavContent({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
    const [role, setRole] = useState<string>("");
    const [selectedKey, setSelectedKey] = useState<string>("");
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        // Read role from sessionStorage/localStorage so each tab keeps its own session
        try {
            const userData = sessionStorage.getItem("user") || localStorage.getItem("user");
            if (userData) {
                const parsed = JSON.parse(userData);
                setRole(parsed?.role || "");
                return;
            }
        } catch (e) {
            // ignore parse errors
        }

        // Fallback: try server session (shared) only if no client session found
        fetch("/api/session")
            .then((res) => res.json())
            .then((data) => setRole(data?.user?.role || ""))
            .catch(() => {});
    }, []);

    const menuItems = getMenuByRole(role?.toLowerCase?.() || "");

    useEffect(() => {
        if (menuItems.length > 0) {
            let bestMatch = null;
            let maxLength = 0;

            for (const item of menuItems) {
                if (pathname === item.href || pathname.startsWith(item.href + "/")) {
                    if (item.href.length > maxLength) {
                        bestMatch = item;
                        maxLength = item.href.length;
                    }
                }
            }

            if (bestMatch) {
                setSelectedKey(bestMatch.key);
            } else {
                setSelectedKey("");
            }
        }
    }, [pathname, menuItems]);

    const [loggingOut, setLoggingOut] = useState(false);

    // Cùng luồng với Header: thu hồi token + hủy cookie phiên, không chỉ xóa storage
    const handleLogout = async () => {
        if (loggingOut) return;
        setLoggingOut(true);
        await logoutSession();
        router.push("/auth/login");
    };

    const handleMenuClick = (e: any) => {
        const clickedItem = menuItems.find((item) => item.key === e.key);
        if (clickedItem) {
            setSelectedKey(e.key);
            router.push(clickedItem.href);
            onNavigate?.();
        }
    };

    return (
        <>
            <div className={`flex h-14 shrink-0 items-center gap-2 border-b ${collapsed ? "justify-center" : "px-3"}`}>
                <img src="/logo_phong_kham.png" alt="Logo Phòng khám" className="h-8 w-8 object-contain" />
                {!collapsed && (
                    <div className="min-w-0">
                        <div className="truncate font-heading text-sm font-bold">Phòng Khám Bảo Phát</div>
                        <div className="truncate text-xs text-muted-foreground">Quản lý phòng khám & thuốc</div>
                    </div>
                )}
            </div>

            <nav aria-label="Menu chính" className="min-h-0 flex-1 overflow-y-auto px-1 py-2">
                <Menu
                    mode="inline"
                    className="!border-none"
                    items={menuItems.map((item) => ({
                        key: item.key,
                        icon: item.icon,
                        label: item.label,
                    }))}
                    selectedKeys={[selectedKey]}
                    onClick={handleMenuClick}
                />
            </nav>

            <div className="shrink-0 border-t p-2">
                <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    aria-label="Đăng xuất"
                    title={collapsed ? "Đăng xuất" : undefined}
                    className="flex min-h-[36px] w-full items-center justify-center gap-2 rounded-md text-base font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:text-gray-400"
                >
                    <LogoutOutlined />
                    {!collapsed && "Đăng xuất"}
                </button>
            </div>
        </>
    );
}

/** Thanh bên từ màn hình md trở lên; điện thoại dùng MobileNav. */
export default function Navbar() {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <Sider
            theme="light"
            collapsible
            breakpoint="lg"
            collapsed={collapsed}
            onCollapse={setCollapsed}
            width={220}
            collapsedWidth={64}
            className="max-md:!hidden !sticky top-0 h-screen border-r [&>.ant-layout-sider-children]:flex [&>.ant-layout-sider-children]:flex-col [&>.ant-layout-sider-trigger]:border-r"
        >
            <NavContent collapsed={collapsed} />
        </Sider>
    );
}

export function MobileNav() {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <button type="button" aria-label="Mở menu" className="flex size-10 items-center justify-center rounded-md hover:bg-muted md:hidden">
                    <MenuOutlined className="text-lg" />
                </button>
            </SheetTrigger>
            <SheetContent side="left" aria-describedby={undefined} className="w-[260px] gap-0 bg-white">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <NavContent onNavigate={() => setOpen(false)} />
            </SheetContent>
        </Sheet>
    );
}
