"use client";

import React, { useId } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Cell,
} from "recharts";

type ChartData = {
  name: string;
  value: number;
  highlight?: boolean;
};

interface PerCapitaExpenditureChartProps {
  title: string;
  data: ChartData[];
  highlightColor?: string;
  defaultColor?: string;
  currencySymbol?: string;
  maxValue?: number;
}

const PerCapitaExpenditureChart: React.FC<PerCapitaExpenditureChartProps> = ({
  title,
  data,
  highlightColor = "#0B5D1E",
  defaultColor = "#93C5FD",
  currencySymbol = "₦",
  maxValue,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const hiGradId = `pce-hi-${uid}`;
  const defGradId = `pce-def-${uid}`;

  return (
    <div className="ngf-glass-panel rounded-3xl p-5 sm:p-6">
      <h3 className="text-lg font-bold text-[#0B3D17] text-center mb-4 pb-2 border-b border-emerald-950/10">
        {title}
      </h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart
          data={data}
          margin={{ top: 28, right: 24, left: 4, bottom: 16 }}
          barCategoryGap="24%"
        >
          <defs>
            <linearGradient id={hiGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={highlightColor} stopOpacity={1} />
              <stop offset="100%" stopColor={highlightColor} stopOpacity={0.75} />
            </linearGradient>
            <linearGradient id={defGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={defaultColor} stopOpacity={1} />
              <stop offset="100%" stopColor={defaultColor} stopOpacity={0.68} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke="rgba(11, 61, 23, 0.08)" vertical={false} />
          <XAxis
            dataKey="name"
            axisLine={{ stroke: "rgba(11, 61, 23, 0.12)" }}
            tickLine={false}
            tick={{ fontSize: 11, fontWeight: 600, fill: "#354E3C" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#55615B", fontWeight: 500 }}
            domain={[0, maxValue || ((max: number) => Math.ceil((max || 100) * 1.16))]}
            tickFormatter={(val) =>
              `${currencySymbol}${val >= 1000 ? `${(val / 1000).toFixed(0)}K` : val}`
            }
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(11, 61, 23, 0.95)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "14px",
              color: "#fff",
              fontSize: "12px",
            }}
            cursor={{ fill: "rgba(16, 185, 129, 0.08)", radius: 8 }}
            formatter={(label: React.ReactNode) => {
              if (typeof label === "number") {
                return `${currencySymbol}${label.toLocaleString()}`;
              }
              return label;
            }}
          />
          <Bar
            dataKey="value"
            radius={[10, 10, 0, 0]}
            maxBarSize={46}
          >
            <LabelList
              dataKey="value"
              position="top"
              style={{ fill: "#0B3D17", fontWeight: 700, fontSize: 11 }}
              formatter={(label) => {
                if (typeof label === "number") {
                  return `${currencySymbol}${label.toLocaleString()}`;
                }
                return label;
              }}
            />
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.highlight ? `url(#${hiGradId})` : `url(#${defGradId})`}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PerCapitaExpenditureChart;
