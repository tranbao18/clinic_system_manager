"use client";

import { Button } from "antd";

interface Props {
  count: number;
  noun: string;
  onClear: () => void;
  children: React.ReactNode;
}

/** Thanh thao tác cho các dòng đang chọn: dính đáy màn hình, chỉ hiện khi có dòng được chọn. */
export default function BulkActionBar({ count, noun, onClear, children }: Props) {
  if (count === 0) return null;
  return (
    <div
      role="region"
      aria-label="Thao tác với các dòng đã chọn"
      className="sticky bottom-4 z-[5] mx-auto mt-4 flex w-fit max-w-full flex-wrap items-center gap-3 rounded-lg border bg-white px-4 py-2 shadow-lg"
    >
      <span role="status" className="font-medium">Đã chọn {count} {noun}</span>
      <Button type="text" onClick={onClear}>Bỏ chọn</Button>
      {children}
    </div>
  );
}
