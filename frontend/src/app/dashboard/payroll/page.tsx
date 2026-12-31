"use client";

import StatusTag from "@/components/StatusTag";
import { useEffect, useMemo, useState } from "react";
import {
    Layout,
    Table,
    Button,
    Input,
    message,
    Space,
    Popconfirm,
    Modal,
    Upload,
    Typography,
    Alert,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { TableRowSelection } from "antd/es/table/interface";
import type { UploadFile } from "antd";
import { useRouter } from "next/navigation";
import PayrollService, { Payroll } from "@/lib/services/payrollService";
import { EditOutlined, DeleteOutlined, PlusOutlined, MailOutlined, SendOutlined, FileExcelOutlined, UploadOutlined } from "@ant-design/icons";
import { EmptyState, ListSkeleton } from "@/components/ListState";
import BulkActionBar from "@/components/BulkActionBar";

const { Text } = Typography;

const { Content } = Layout;
const { Search } = Input;

interface PayrollTableItem extends Payroll {
    key: string;
    employeeName: string;
    employeeEmail: string;
}

export default function PayrollPage() {
    const [payrolls, setPayrolls] = useState<PayrollTableItem[]>([]);
    const [searchText, setSearchText] = useState("");
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
    const [sendingEmail, setSendingEmail] = useState(false);
    const [sendingEmailIds, setSendingEmailIds] = useState<Set<string>>(new Set());
    const [importModalVisible, setImportModalVisible] = useState(false);
    const [importing, setImporting] = useState(false);
    const [importResult, setImportResult] = useState<{
        success: number;
        failed: number;
        skipped?: number;
        errors: Array<{ row: number; name: string; error: string; type?: string }>;
    } | null>(null);
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [role, setRole] = useState<string>("");
    const router = useRouter();

    // TỰ VIÊTS
    useEffect(() => {
        const fetchRole = async () => {
            try {
                const res = await fetch("/api/session", { cache: "no-store" });
                const data = await res.json();
                setRole((data?.user?.role || "").toLowerCase());
            } catch {
                setRole("");
            }
        };
        fetchRole();
    }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("vi-VN").format(amount || 0);
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString("vi-VN");
    };
    // 

    const fetchPayrolls = async () => {
        try {
            setLoadFailed(false);
            setLoading(true);
            const data = await PayrollService.getAll();

            const payrollsWithEmployee = await Promise.all(
                data.map(async (p: Payroll) => {
                    let employeeName = "N/A";
                    let employeeEmail = "N/A";

                    if (typeof p.employee_id === "object" && p.employee_id) {
                        employeeName = p.employee_id.fullname || "N/A";
                        employeeEmail = p.employee_id.email || "N/A";
                    } else if (typeof p.employee_id === "string") {
                        try {
                            const empRes = await fetch(`/api/employees/${p.employee_id}`, {
                                cache: "no-store",
                            });
                            if (empRes.ok) {
                                const emp = await empRes.json();
                                employeeName = emp.fullname || "N/A";
                                employeeEmail = emp.email || "N/A";
                            }
                        } catch (err) {
                            console.error("Error fetching employee:", err);
                        }
                    }

                    return {
                        ...p,
                        key: p._id,
                        employeeName,
                        employeeEmail,
                        emailSent: p.emailSent ?? false,
                    };
                })
            );

            const activePayrolls = payrollsWithEmployee.filter((p) => !p.disabled);
            setPayrolls(activePayrolls);
        } catch (error: any) {
            setLoadFailed(true);
            message.error("Không thể tải danh sách bảng lương: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayrolls();
    }, []);

    // Danh sách hiển thị suy ra từ danh sách gốc + ô tìm kiếm (giữ bộ lọc sau khi tải lại)
    const filteredPayrolls = useMemo(() => {
        const searchValue = searchText.trim().toLowerCase();
        if (!searchValue) return payrolls;
        return payrolls.filter(
            (p) =>
                p.employeeName.toLowerCase().includes(searchValue) ||
                p.employeeEmail.toLowerCase().includes(searchValue)
        );
    }, [payrolls, searchText]);

    useEffect(() => {
        const visibleKeys = filteredPayrolls.map((p) => p._id);
        setSelectedRowKeys((prevKeys) => {
            const validSelectedKeys = prevKeys.filter((key) =>
                visibleKeys.includes(String(key))
            );
            return validSelectedKeys.length !== prevKeys.length
                ? validSelectedKeys
                : prevKeys;
        });
    }, [filteredPayrolls]);

    // TỰ VIẾT
    const onSearch = (value: string) => {
        setSearchText(value);
    };

    const handleDelete = async (id: string) => {
        try {
            await PayrollService.delete(id);
            message.success("Xóa bảng lương thành công");
            fetchPayrolls();
        } catch (error: any) {
            message.error("Lỗi khi xóa bảng lương: " + error.message);
        }
    };
    // 

    // Gửi đúng bảng lương của dòng được bấm (theo payroll id), không phải bảng lương tháng hiện tại
    const handleSendEmail = async (payrollId: string) => {
        setSendingEmailIds((prev) => new Set(prev).add(payrollId));

        try {
            const result = await PayrollService.sendPayrollEmail(payrollId);

            message.success(
                result.message || "Đã gửi email bảng lương thành công",
                3
            );

            await fetchPayrolls();
        } catch (error: any) {
            console.error("Error sending email:", error);
            message.error("Lỗi khi gửi email: " + (error.message || "Không xác định"), 5);
        } finally {
            setSendingEmailIds((prev) => {
                const newSet = new Set(prev);
                newSet.delete(payrollId);
                return newSet;
            });
        }
    };

    const handleSendBulkEmail = async () => {
        if (selectedRowKeys.length === 0) {
            message.warning("Vui lòng chọn ít nhất một bảng lương để gửi email");
            return;
        }

        try {
            setSendingEmail(true);

            // Mỗi dòng là một bảng lương riêng (một nhân viên có thể có nhiều tháng)
            const payrollIds = filteredPayrolls
                .filter((p) => selectedRowKeys.includes(p._id))
                .map((p) => p._id);

            const result = await PayrollService.sendPayrollEmailBulk(payrollIds);

            if (result.results && Array.isArray(result.results)) {
                const successResults = result.results.filter(
                    (r) => r.status === "success"
                );
                const failedResults = result.results.filter(
                    (r) => r.status === "failed"
                );
                const successCount = successResults.length;
                const failCount = failedResults.length;

                await fetchPayrolls();

                if (failCount === 0) {
                    message.success(
                        `Đã gửi thành công ${successCount} email bảng lương`,
                        3
                    );
                } else {
                    message.warning(
                        `Đã gửi thành công ${successCount} email bảng lương, thất bại ${failCount}`,
                        5
                    );

                    failedResults.forEach((r) => {
                        console.error(`Lỗi gửi email bảng lương ${r.payrollId}:`, r.message);
                    });
                }
            } else {
                await fetchPayrolls();
                message.success("Đã gửi email cho các bảng lương đã chọn", 3);
            }

            setSelectedRowKeys([]);
        } catch (error: any) {
            console.error("Error sending bulk email:", error);
            message.error(
                "Lỗi khi gửi email hàng loạt: " + (error.message || "Không xác định"),
                5
            );
        } finally {
            setSendingEmail(false);
        }
    };

    const handleImport = async () => {
        if (fileList.length === 0) {
            message.warning("Vui lòng chọn file để import");
            return;
        }

        const fileItem = fileList[0];
        const file = fileItem?.originFileObj || fileItem;

        if (!file || !(file instanceof File)) {
            message.warning("File không hợp lệ. Vui lòng chọn lại file.");
            return;
        }

        setImporting(true);
        setImportResult(null);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const res = await fetch("/api/payrolls/import", {
                method: "POST",
                body: formData,
            });

            let data;
            try {
                const text = await res.text();
                data = text ? JSON.parse(text) : {};
            } catch (parseError) {
                console.error("Parse JSON error:", parseError);
                throw new Error("Không thể đọc phản hồi từ server");
            }

            const skipped = data.skipped || 0;
            const success = data.success || 0;
            const failed = data.failed || 0;

            if (!res.ok) {
                const errorMsg = data.error || data.message || "Không thể import file";
                setImportResult({
                    success,
                    failed,
                    skipped,
                    errors: data.errors || [],
                });
                message.error(errorMsg);
                return;
            }

            setImportResult({
                success,
                failed,
                skipped,
                errors: data.errors || [],
            });

            if (success > 0) {
                message.success(
                    `Import thành công ${success} bảng lương` +
                    (failed > 0 ? `, ${failed} thất bại` : "") +
                    (skipped > 0 ? `, ${skipped} bị bỏ qua (đã có bảng lương trong tháng đó)` : "")
                );
                fetchPayrolls(); // Refresh danh sách
            } else if (failed > 0) {
                message.warning(`Import thất bại: ${failed} bảng lương không thể import`);
            } else {
                message.warning("Không có bảng lương nào được import thành công");
            }
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : "Lỗi khi import file";
            console.error("Import error:", error);
            message.error(errorMessage);
            setImportResult({
                success: 0,
                failed: 0,
                skipped: 0,
                errors: [{ row: 0, name: "", error: errorMessage }],
            });
        } finally {
            setImporting(false);
        }
    };

    const handleImportModalClose = () => {
        setImportModalVisible(false);
        setFileList([]);
        setImportResult(null);
    };

    const rowSelection: TableRowSelection<PayrollTableItem> = {
        selectedRowKeys,
        onChange: (newSelectedRowKeys: React.Key[]) => {
            setSelectedRowKeys(newSelectedRowKeys);
        },
        getCheckboxProps: (record) => ({
            disabled: record.employeeEmail === "N/A" || !record.employeeEmail,
            name: record.employeeName,
        }),
    };

    const columns: ColumnsType<PayrollTableItem> = [
        {
            title: "Nhân viên",
            dataIndex: "employeeName",
            key: "employeeName",
            sorter: (a, b) => a.employeeName.localeCompare(b.employeeName),
        },
        {
            title: "Email",
            dataIndex: "employeeEmail",
            key: "employeeEmail",
        },
        {
            title: "Lương cơ bản",
            dataIndex: "basic_salary",
            key: "basic_salary",
            render: (value: number) => `${formatCurrency(value)} đ`,
            sorter: (a, b) => (a.basic_salary || 0) - (b.basic_salary || 0),
        },
        {
            title: "Thực nhận",
            dataIndex: "net_salary",
            key: "net_salary",
            render: (value: number) => (
                <strong className="text-foreground">
                    {formatCurrency(value)} đ
                </strong>
            ),
            sorter: (a, b) => (a.net_salary || 0) - (b.net_salary || 0),
        },
        {
            title: "Ngày thanh toán",
            dataIndex: "paydate",
            key: "paydate",
            render: (value: string) => formatDate(value),
            sorter: (a, b) =>
                new Date(a.paydate).getTime() - new Date(b.paydate).getTime(),
        },
        {
            title: "Email đã gửi",
            dataIndex: "emailSent",
            key: "emailSent",
            render: (value: boolean) =>
                value ? (
                    <StatusTag color="green">Đã gửi</StatusTag>
                ) : (
                    <StatusTag color="default">Chưa gửi</StatusTag>
                ),
        },
        {
            title: "Thao tác",
            key: "action",
            render: (_, record) => {
                const isSending = sendingEmailIds.has(record._id);
                // Nhân viên đã bị xóa (employee_id null) hoặc không có email thì không gửi được
                const canSendEmail = !!record.employee_id && record.employeeEmail !== "N/A";
                const canEdit = role === "admin" || role === "accountant";
                const canDelete = role === "admin";

                return (
                    <Space size={0}>
                        {canEdit && (
                            <Button
                                type="link"
                                size="small"
                                icon={<EditOutlined />}
                                onClick={() => router.push(`/dashboard/payroll/${record._id}`)}
                            >
                                Sửa
                            </Button>
                        )}
                        <Button
                            type="link"
                            size="small"
                            icon={<MailOutlined />}
                            onClick={() => handleSendEmail(record._id)}
                            loading={isSending}
                            disabled={isSending || !canSendEmail}
                        >
                            Gửi email
                        </Button>
                        {canDelete && (
                            <Popconfirm
                                title="Xóa bảng lương này?"
                                onConfirm={() => handleDelete(record._id)}
                                okText="Xóa"
                                cancelText="Hủy"
                            >
                                <Button
                                    type="link"
                                    size="small"
                                    danger
                                    icon={<DeleteOutlined />}
                                >
                                    Xóa
                                </Button>
                            </Popconfirm>
                        )}
                    </Space>
                );
            },
        },
    ];

    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Content className="p-5">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
                    <h1 className="text-headline">Quản lý Bảng lương</h1>
                    <Space wrap>
                        <Search
                            placeholder="Tìm kiếm theo tên hoặc email nhân viên"
                            onSearch={onSearch}
                            style={{ width: 300 }}
                            allowClear
                        />
                        {(role === "admin" || role === "accountant") && (
                            <>
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={() => router.push("/dashboard/payroll/new")}
                                >
                                    Tạo bảng lương mới
                                </Button>
                                <Button
                                    icon={<FileExcelOutlined />}
                                    onClick={() => setImportModalVisible(true)}
                                >
                                    Import Excel/CSV
                                </Button>
                            </>
                        )}
                    </Space>
                </div>

                {loading && payrolls.length === 0 ? (
                    <ListSkeleton />
                ) : (
                    <Table
                        rowSelection={rowSelection}
                        columns={columns}
                        locale={{ emptyText: <EmptyState noun="bảng lương" failed={loadFailed} filtered={payrolls.length > 0} action={role === "admin" || role === "accountant" ? { label: "Tạo bảng lương", onClick: () => router.push("/dashboard/payroll/new") } : undefined} /> }}
                        dataSource={filteredPayrolls}
                        loading={loading}
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: true,
                            showTotal: (total) => `Tổng ${total} bảng lương`,
                        }}
                    />
                )}

                <BulkActionBar count={selectedRowKeys.length} noun="bảng lương" onClear={() => setSelectedRowKeys([])}>
                    <Button
                        type="primary"
                        icon={<SendOutlined />}
                        onClick={handleSendBulkEmail}
                        loading={sendingEmail}
                    >
                        Gửi email
                    </Button>
                </BulkActionBar>

                {/* Modal Import */}
                <Modal
                    title="Import bảng lương từ file Excel/CSV"
                    open={importModalVisible}
                    onCancel={handleImportModalClose}
                    onOk={handleImport}
                    okText="Import"
                    cancelText="Hủy"
                    confirmLoading={importing}
                    width={600}
                    okButtonProps={{ disabled: importing }}
                >
                    <div className="space-y-4">
                        <Alert
                            message="Hướng dẫn"
                            description={
                                <div className="mt-2">
                                    <Text strong>Định dạng file:</Text>
                                    <ul className="list-disc list-inside mt-1 space-y-1">
                                        <li>File Excel (.xlsx, .xls) hoặc CSV (.csv)</li>
                                        <li>Kích thước tối đa: 10MB</li>
                                    </ul>
                                    <Text strong className="block mt-2">
                                        Cấu trúc file:
                                    </Text>
                                    <ul className="list-disc list-inside mt-1 space-y-1">
                                        <li>
                                            <Text code>Tên nhân viên</Text> hoặc <Text code>Email</Text> (bắt buộc)
                                        </li>
                                        <li>
                                            <Text code>Lương cơ bản</Text> (bắt buộc, phải lớn hơn 0)
                                        </li>
                                        <li>
                                            <Text code>Thưởng</Text> (tùy chọn, mặc định 0)
                                        </li>
                                        <li>
                                            <Text code>Khấu trừ</Text> (tùy chọn, mặc định 0)
                                        </li>
                                        <li>
                                            <Text code>Ngày thanh toán</Text> (tùy chọn, mặc định ngày hiện tại)
                                        </li>
                                    </ul>
                                    <Text className="block mt-2 text-xs text-gray-500">
                                        Lưu ý: Hệ thống sẽ tự động tính <Text code>Lương thực nhận</Text> = Lương cơ bản + Thưởng - Khấu trừ
                                    </Text>
                                </div>
                            }
                            type="info"
                            showIcon
                            className="mb-4"
                        />

                        <Upload
                            fileList={fileList}
                            beforeUpload={(file) => {
                                const fileName = file.name.toLowerCase();
                                const hasValidExtension =
                                    fileName.endsWith(".xlsx") ||
                                    fileName.endsWith(".xls") ||
                                    fileName.endsWith(".csv");

                                const isValidMimeType =
                                    file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
                                    file.type === "application/vnd.ms-excel" ||
                                    file.type === "text/csv" ||
                                    file.type === "application/octet-stream";

                                const isValidType = hasValidExtension || isValidMimeType;

                                if (!isValidType) {
                                    message.error(
                                        "Chỉ chấp nhận file Excel (.xlsx, .xls) hoặc CSV (.csv)"
                                    );
                                    return false;
                                }

                                if (file.size > 10 * 1024 * 1024) {
                                    message.error("File quá lớn. Kích thước tối đa là 10MB");
                                    return false;
                                }

                                setFileList([file]);
                                return false; // Ngăn tự động upload
                            }}
                            onChange={(info) => {
                                if (info.fileList.length > 0) {
                                    setFileList(info.fileList);
                                }
                            }}
                            onRemove={() => {
                                setFileList([]);
                                return true;
                            }}
                            maxCount={1}
                            accept=".xlsx,.xls,.csv"
                        >
                            <Button icon={<UploadOutlined />}>Chọn file</Button>
                        </Upload>

                        {importResult && (
                            <div className="mt-4">
                                <Alert
                                    message={
                                        `Import hoàn tất: ${importResult.success} thành công, ${importResult.failed} thất bại` +
                                        (typeof importResult.skipped === "number"
                                            ? `, ${importResult.skipped} bị bỏ qua`
                                            : "")
                                    }
                                    type={importResult.failed === 0 ? "success" : "warning"}
                                    showIcon
                                    className="mb-2"
                                />
                                {importResult.errors.length > 0 && (
                                    <div className="mt-2 max-h-40 overflow-y-auto">
                                        <Text strong className="text-destructive">
                                            Chi tiết lỗi:
                                        </Text>
                                        <ul className="list-disc list-inside mt-1 space-y-1 text-sm">
                                            {importResult.errors.map((err, idx) => {
                                                const isSkipped = err.type === "skipped";
                                                return (
                                                    <li key={idx}>
                                                        Dòng {err.row}: {err.name} -{" "}
                                                        {isSkipped ? "[BỎ QUA] " : ""}
                                                        {err.error}
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </Modal>
            </Content>
        </Layout>
    );
}

