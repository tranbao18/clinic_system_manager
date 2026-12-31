// TỰ VIẾT
"use client";

import { Card } from "antd";
import { ReactNode } from "react";

interface ReportCardProps {
    title: string;
    value: string | number;
    icon?: ReactNode;
}

export default function ReportCard({ title, value, icon }: ReportCardProps) {
    return (
        <Card>
            <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">{title}</p>
                    <p className="font-heading text-2xl font-bold">{value}</p>
                </div>
                {icon && (
                    <div aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-lg text-muted-foreground">
                        {icon}
                    </div>
                )}
            </div>
        </Card>
    );
}
