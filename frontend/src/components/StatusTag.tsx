"use client";

import { Tag } from "antd";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  MinusCircleOutlined,
} from "@ant-design/icons";

// Trạng thái luôn có biểu tượng + chữ, không chỉ dựa vào màu
const ICONS: Record<string, React.ReactNode> = {
  green: <CheckCircleOutlined />,
  orange: <ExclamationCircleOutlined />,
  red: <CloseCircleOutlined />,
  blue: <ClockCircleOutlined />,
};

const CLASSES: Record<string, string> = {
  green: "!bg-success-50 !text-success-foreground !border-success-200",
  orange: "!bg-warning-50 !text-warning-foreground !border-warning-200",
  red: "!bg-destructive-50 !text-destructive-foreground !border-destructive-200",
  blue: "!bg-primary-50 !text-primary-700 !border-primary-200",
};

export default function StatusTag({ color = "default", children }: { color?: string; children: React.ReactNode }) {
  return (
    <Tag icon={ICONS[color] ?? <MinusCircleOutlined />} className={`!text-xs uppercase ${CLASSES[color] ?? "!text-muted-foreground"}`}>
      {children}
    </Tag>
  );
}
