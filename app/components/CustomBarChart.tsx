"use client";

import React, { useId } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";

interface DataProps {
  healthBudget?: number;
  state?: string;
  stateBudget?: number;
  total?: number;
  name?: string;
  value?: number;
  color?: string;
}

type BarChartProps = {
  title: string;
  data: DataProps[];
  benchmark?: number; // reference line value (optional)
};

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const val = Number(payload[0]?.value ?? 0);
  const meetsBenchmark = val >= 15;
  return (
    <div className="rounded-2xl bg-[#0B3D17]/95 backdrop-blur-md px-3.5 py-2.5 text-xs text-white shadow-xl border border-white/15 min-w-[160px]">
      <p className="font-bold text-[#F6DE9C] mb-1">{label}</p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-emerald-100">Allocation:</span>
        <span className={`font-bold tabular-nums ${meetsBenchmark ? "text-emerald-300" : "text-rose-300"}`}>
          {val}%
        </span>
      </div>
    </div>
  );
};

export default function CustomBarChart({
  title,
  data,
  benchmark,
}: BarChartProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const greenGradId = `custom-pass-${uid}`;
  const redGradId = `custom-warn-${uid}`;

  return (
    <div className="ngf-glass-panel rounded-3xl p-6 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-emerald-950/10">
        <h2 className="text-lg font-bold text-[#0B3D17]">{title}</h2>
        <div className="flex items-center gap-3 text-xs font-medium text-[#55615B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
            ≥ 15% Target
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
            &lt; 15%
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={340}>
        <BarChart
          data={data}
          margin={{ top: 28, right: 24, left: 0, bottom: 20 }}
          barCategoryGap="24%"
        >
          <defs>
            <linearGradient id={greenGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#017F01" stopOpacity={1} />
              <stop offset="100%" stopColor="#34D399" stopOpacity={0.85} />
            </linearGradient>
            <linearGradient id={redGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DC2626" stopOpacity={1} />
              <stop offset="100%" stopColor="#FB7185" stopOpacity={0.85} />
            </linearGradient>
          </defs>

          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="rgba(11, 61, 23, 0.08)" />
          <XAxis
            dataKey="state"
            interval={0}
            angle={-18}
            textAnchor="end"
            height={52}
            axisLine={{ stroke: "rgba(11, 61, 23, 0.12)" }}
            tickLine={false}
            tick={{ fontSize: 11, fontWeight: 600, fill: "#354E3C" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#55615B", fontWeight: 500 }}
            tickFormatter={(val) => `${val}%`}
            domain={[
              0,
              (dataMax: number) => Math.max(20, Math.ceil((dataMax * 1.15) / 5) * 5),
            ]}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "rgba(16, 185, 129, 0.08)", radius: 8 }}
          />

          {benchmark && (
            <ReferenceLine
              y={benchmark}
              stroke="#0B5D1E"
              strokeWidth={1.75}
              strokeDasharray="5 5"
              label={{
                value: `${benchmark}% Abuja Target`,
                position: "insideTopRight",
                fill: "#0B5D1E",
                fontSize: 11,
                fontWeight: 700,
              }}
            />
          )}

          <Bar dataKey="total" radius={[10, 10, 0, 0]} maxBarSize={46}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={(entry?.total ?? 0) < 15 ? `url(#${redGradId})` : `url(#${greenGradId})`}
              />
            ))}
            <LabelList
              dataKey="total"
              position="top"
              formatter={(val: any) => `${val}%`}
              style={{ fill: "#0B3D17", fontSize: 11, fontWeight: 700 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
