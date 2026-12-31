"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Layout,
  Table,
  Button,
  Input,
  message,
  Select,
  Popconfirm,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import EmployeesService from "@/lib/services/employeesService";
import { EmptyState, ListSkeleton } from "@/components/ListState";

const { Content } = Layout;
const { Search } = Input;

interface Employee {
  key: string;
  _id: string;
  fullname: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
  position: string;
  specialization?: string;
  created_at: string;
}

// TỰ VIẾT
function removeVietnameseTones(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}
//

export default function EmployeesPage() {
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [role, setRole] = useState<string>("");
  const [searchText, setSearchText] = useState("");
  const [positionFilter, setPositionFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const router = useRouter();

  // TỰ VIẾT
  const onSearch = (value: string) => {
    setSearchText(value || "");
  };
  //

  // TỰ VIẾT
  const onFilterByRole = (value: string | null | undefined) => {
    setPositionFilter(value || null);
  };
  //

  // Tìm kiếm và lọc chức vụ áp dụng đồng thời (không reset lẫn nhau)
  const employees = useMemo(() => {
    const searchValue = removeVietnameseTones(searchText.trim().toLowerCase());
    const position = (positionFilter || "").toLowerCase();
    return allEmployees.filter((emp) => {
      if (searchValue && !removeVietnameseTones((emp.fullname || "").toLowerCase()).includes(searchValue)) {
        return false;
      }
      if (position && (emp.position || "").toLowerCase() !== position) {
        return false;
      }
      return true;
    });
  }, [allEmployees, searchText, positionFilter]);

  // TỰ VIẾT
  const handleDelete = async (id: string) => {
    try {
      await EmployeesService.deleteEmployee(id);
      message.success("Xóa nhân viên thành công");

      setAllEmployees((prev) => prev.filter((e) => e._id !== id));
    } catch (err: any) {
      console.error("Delete error:", err);
      message.error(err.message || "Lỗi khi xóa nhân viên");
    }
  };
  //

  const mapGenderToApiValue = (gender: string) => {
    if (gender === "Male") return "Nam";
    if (gender === "Female") return "Nữ";
    return gender;
  };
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

  const canDelete = role === "admin";

  const columns: ColumnsType<Employee> = [
    { title: "Họ tên", dataIndex: "fullname" },
    { title: "Giới tính", dataIndex: "gender" },
    { title: "Chức vụ", dataIndex: "position" },
    { title: "Chuyên môn", dataIndex: "specialization" },
    { title: "Email", dataIndex: "email" },
    { title: "Số điện thoại", dataIndex: "phone" },
    {
      title: "Ngày sinh",
      dataIndex: "dob",
      render: (value: string) => {
        if (!value) return "-";
        // Backend trả ngày sinh dạng YYYY-MM-DD → dayjs đọc theo giờ địa phương, không lệch ngày
        const date = dayjs(value);
        return date.isValid() ? date.format("DD/MM/YYYY") : "-";
      },
    },

    {
      title: "Hành động",
      render: (_, record) => (
        <div className="flex gap-2">
          <Button onClick={() => router.push(`/dashboard/employees/${record._id}`)}>
            Xem chi tiết
          </Button>
          {canDelete && (
            <Popconfirm
              title="Bạn có chắc muốn xóa nhân viên này?"
              description="Tài khoản sẽ bị khóa. Bệnh án, lịch hẹn và bảng lương vẫn được giữ."
              onConfirm={() => handleDelete(record._id)}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Button danger>Xóa</Button>
            </Popconfirm>
          )}
        </div>
      ),
    },
  ];

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoadFailed(false);
        setLoading(true);
        const data = await EmployeesService.getAll();
        const mapped = data.map((e: any, index: number) => ({
          key: e._id || index.toString(),
          _id: e._id,
          fullname: e.fullname,
          dob: e.dob,
          gender: mapGenderToApiValue(e.gender),
          phone: e.phone,
          email: e.email,
          position: e.position,
          specialization: e.specialization || "-",
          created_at: e.created_at,
        }));
        setAllEmployees(mapped);
      } catch (err: any) {
        setLoadFailed(true);
        message.error(err?.message || "Không thể tải danh sách nhân viên");
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, []);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Layout>
        <Content className="p-5">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
            <h1 className="text-headline">Danh sách Nhân viên</h1>
            <div className="flex flex-wrap gap-2">
              {canDelete && (
                <Button
                  onClick={() => router.push("/dashboard/employees/disabled")}
                >
                  Thùng rác
                </Button>
              )}
              <Button
                type="primary"
                onClick={() => router.push("/dashboard/employees/new")}
              >
                Tạo nhân viên
              </Button>
            </div>
          </div>

          {/* Tìm kiếm & Lọc */}
          <div className="flex flex-wrap gap-4 mb-4">
            <Search
              placeholder="Tìm theo tên nhân viên"
              onSearch={onSearch}
              allowClear
              enterButton
              className="w-80"
            />

            <Select
              allowClear
              placeholder="Lọc theo chức vụ"
              aria-label="Lọc theo chức vụ"
              onChange={onFilterByRole}
              className="w-60"
              options={[
                { label: "Bác sĩ", value: "Bác sĩ" },
                { label: "Y tá", value: "Y tá" },
                { label: "Lễ tân", value: "Lễ tân" },
                { label: "Kế toán", value: "Kế toán" },
              ]}
            />
          </div>

          {loading ? (
            <ListSkeleton />
          ) : (
            <Table
              columns={columns}
              locale={{ emptyText: <EmptyState noun="nhân viên" failed={loadFailed} filtered={allEmployees.length > 0} action={{ label: "Tạo nhân viên", onClick: () => router.push("/dashboard/employees/new") }} /> }}
              dataSource={employees}
              pagination={{ pageSize: 6, showSizeChanger: false }}
              bordered
            />
          )}
        </Content>
      </Layout>
    </Layout>
  );
}
//
