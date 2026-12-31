"use client";

import { LineChart, PieChart } from "@mui/x-charts";
import { chartColors, chartOtherColor } from "@/lib/theme";

interface Props {
  xLabels: string[];
  incomeSeries: number[];
  expenseSeries: number[];
  stockData: { id: number; value: number; label: string }[];
}

const OTHER_LABEL = "Khác";
const compactVnd = new Intl.NumberFormat("vi-VN", { notation: "compact" });
const fullVnd = (v: number | null) => `${(v ?? 0).toLocaleString("vi-VN")} đ`;

export default function ReportCharts({ xLabels, incomeSeries, expenseSeries, stockData }: Props) {
  const coloredStock = stockData.map((item, i) => ({
    ...item,
    color: item.label === OTHER_LABEL ? chartOtherColor : chartColors[i % chartColors.length],
  }));

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <section className="min-w-0 rounded-lg border bg-white p-6 shadow">
        <h2 className="mb-4 text-subhead">Thu - chi theo tháng ({new Date().getFullYear()})</h2>
        {/* Thu và chi chung một trục để so sánh đúng độ lớn */}
        <LineChart
          height={300}
          colors={chartColors}
          series={[
            { data: incomeSeries, label: "Thu nhập", valueFormatter: fullVnd },
            { data: expenseSeries, label: "Chi phí", valueFormatter: fullVnd },
          ]}
          xAxis={[{ scaleType: "point", data: xLabels }]}
          yAxis={[{ width: 64, valueFormatter: (v: number) => compactVnd.format(v) }]}
          grid={{ horizontal: true }}
        />
      </section>

      <section className="min-w-0 rounded-lg border bg-white p-6 shadow">
        <h2 className="mb-4 text-subhead">Cơ cấu tồn kho dược phẩm</h2>
        <PieChart
          height={300}
          series={[{ data: coloredStock, innerRadius: 60, paddingAngle: 1, cornerRadius: 4 }]}
        />
      </section>
    </div>
  );
}
