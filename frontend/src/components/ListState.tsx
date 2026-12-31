"use client";

import { Button, Empty, Skeleton } from "antd";

export function ListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Đang tải" className="rounded-lg border bg-white p-4">
      <Skeleton active title={false} paragraph={{ rows, width: "100%" }} />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Đang tải" className="space-y-5 p-5">
      <Skeleton active title={{ width: 220 }} paragraph={false} />
      <ListSkeleton />
    </div>
  );
}

interface EmptyStateProps {
  /** Tên thứ đang liệt kê, viết thường: "bệnh nhân", "thuốc" */
  noun: string;
  /** Có dữ liệu nhưng bộ lọc loại hết */
  filtered?: boolean;
  /** Tải lỗi: không được nói "chưa có", người dùng sẽ nhập trùng */
  failed?: boolean;
  trash?: boolean;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ noun, filtered, failed, trash, action }: EmptyStateProps) {
  if (failed) {
    return (
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={`Không tải được danh sách ${noun}`}>
        <Button onClick={() => window.location.reload()}>Tải lại trang</Button>
      </Empty>
    );
  }
  if (filtered) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={`Không có ${noun} nào khớp. Thử từ khóa khác hoặc bỏ bộ lọc.`} />;
  }
  return (
    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={trash ? `Thùng rác không có ${noun} nào` : `Chưa có ${noun} nào`}>
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </Empty>
  );
}
