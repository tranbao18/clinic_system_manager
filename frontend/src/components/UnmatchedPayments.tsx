"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Alert, Button, message, Popconfirm, Space, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import {
    getUnmatchedPayments,
    resolveUnmatchedPayment,
    type UnmatchedPayment,
} from "@/lib/services/paymentService";

/** Khoản VNPay đã nhận tiền nhưng chưa ghi vào hóa đơn. Không có khoản nào thì không hiển thị gì. */
export default function UnmatchedPayments({ onAttached }: { onAttached: () => void }) {
    const [items, setItems] = useState<UnmatchedPayment[]>([]);
    const [error, setError] = useState("");
    const [resolvingId, setResolvingId] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setItems(await getUnmatchedPayments());
            setError("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Không thể lấy danh sách khoản cần đối soát");
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const resolve = async (id: string, status: "attached" | "refunded") => {
        try {
            setResolvingId(id);
            await resolveUnmatchedPayment(id, status);
            message.success(status === "attached" ? "Đã gắn vào hóa đơn" : "Đã đánh dấu hoàn tiền");
            if (status === "attached") onAttached();
        } catch (err) {
            message.error(err instanceof Error ? err.message : "Không thể xử lý khoản này");
        } finally {
            setResolvingId(null);
            load();
        }
    };

    const columns: ColumnsType<UnmatchedPayment> = [
        { title: "Mã GD VNPay", dataIndex: "vnp_transaction_no", render: (v) => v || "-" },
        { title: "Số tiền", dataIndex: "amount", render: (v: number) => `${v.toLocaleString("vi-VN")} đ` },
        { title: "Thời gian", dataIndex: "paid_at", render: (v) => dayjs(v).format("DD/MM/YYYY HH:mm") },
        {
            title: "Hóa đơn",
            dataIndex: "invoice_id",
            render: (id?: string) =>
                id ? <Link href={`/dashboard/invoices/${id}`} className="font-mono text-primary-700">{id.slice(-8)}</Link> : "-",
        },
        { title: "Lý do", dataIndex: "reason", render: (v: string) => v.charAt(0).toUpperCase() + v.slice(1) },
        {
            title: "Xử lý",
            render: (_, record) => (
                <Space wrap>
                    <Popconfirm
                        title="Ghi khoản này thành thanh toán của hóa đơn?"
                        onConfirm={() => resolve(record._id, "attached")}
                        okText="Gắn vào hóa đơn"
                        cancelText="Hủy"
                    >
                        <Button size="small" disabled={!record.invoice_id || resolvingId !== null}>Gắn vào hóa đơn</Button>
                    </Popconfirm>
                    <Popconfirm
                        title="Xác nhận đã hoàn tiền cho khách?"
                        description="Thao tác này chỉ đánh dấu, không tự chuyển tiền."
                        onConfirm={() => resolve(record._id, "refunded")}
                        okText="Đã hoàn tiền"
                        cancelText="Hủy"
                    >
                        <Button size="small" disabled={resolvingId !== null}>Đã hoàn tiền</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    if (error) {
        return (
            <Alert
                className="mb-4"
                type="error"
                showIcon
                message={error}
                action={<Button size="small" onClick={load}>Thử lại</Button>}
            />
        );
    }
    if (items.length === 0) return null;

    return (
        <section aria-labelledby="unmatched-title" className="mb-5">
            <h2 id="unmatched-title" className="mb-1 text-lg font-bold">Khoản VNPay cần đối soát ({items.length})</h2>
            <p className="mb-3 text-sm text-muted-foreground">
                Tiền đã nhận nhưng chưa ghi vào hóa đơn và chưa tính vào doanh thu.
            </p>
            <Table rowKey="_id" size="small" columns={columns} dataSource={items} pagination={false} />
        </section>
    );
}
