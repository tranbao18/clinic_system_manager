"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const SECTIONS: Record<string, string> = {
    employees: "Nhân viên",
    patients: "Bệnh nhân",
    medicines: "Thuốc",
    "medicine-imports": "Nhập thuốc",
    invoices: "Hoá đơn",
    payroll: "Bảng lương",
    // Hồ sơ y tế nằm trong trang bệnh nhân, không có danh sách riêng
    "medical-records": "Bệnh nhân",
};

const LAST: Record<string, string> = { new: "Thêm mới", edit: "Chỉnh sửa", disabled: "Thùng rác" };

/** Chỉ hiện ở trang con (chi tiết, thêm mới, thùng rác); trang danh sách đã có menu chỉ chỗ. */
export default function PageBreadcrumb() {
    const [, section, ...rest] = usePathname().split("/").filter(Boolean);
    if (!section || rest.length === 0 || !SECTIONS[section]) return null;

    const isRecords = section === "medical-records";
    const crumbs = [
        { label: "Tổng quan", href: "/dashboard" },
        { label: SECTIONS[section], href: `/dashboard/${isRecords ? "patients" : section}` },
    ];
    const last = LAST[rest[rest.length - 1]] ?? "Chi tiết";

    return (
        <Breadcrumb className="px-5 pt-4">
            <BreadcrumbList>
                {crumbs.map((crumb) => (
                    <Fragment key={crumb.href}>
                        <BreadcrumbItem>
                            <BreadcrumbLink asChild>
                                <Link href={crumb.href}>{crumb.label}</Link>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                    </Fragment>
                ))}
                <BreadcrumbItem>
                    <BreadcrumbPage>{isRecords ? "Thùng rác hồ sơ y tế" : last}</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
    );
}
