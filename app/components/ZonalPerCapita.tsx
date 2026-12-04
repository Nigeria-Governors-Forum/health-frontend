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
import { formatNumber } from "../lib/formatNumber";

interface StateData {
  state: string;
  health_exp: number;
  state_population: number;
  per_capita: number;
}

interface StateBarChartProps {
  data: StateData[];
  barColor?: string;
  title?: string;
  currencySymbol?: string;
  className?: string;
}

const blueShades = [
  "#93C5FD",
  "#60A5FA",
  "#3B82F6",
  "#2563EB",
  "#1D4ED8",
  "#0B5D1E",
];

const formatCurrency = (value: number, symbol = "") =>
  symbol
    ? symbol + value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    : value.toFixed(1);

const TooltipContent: React.FC<any> = ({
  active,
  payload,
  label,
  currencySymbol,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const val = Number(payload[0]?.value ?? 0);

  return (
    <div className="rounded-2xl bg-[#0B3D17]/95 backdrop-blur-md px-3.5 py-2.5 text-xs text-white shadow-xl border border-white/15 min-w-[160px]">
      <div className="font-bold text-[#F6DE9C] mb-1">{label}</div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-emerald-100">Per Capita:</span>
        <span className="font-bold tabular-nums text-white">
          {formatCurrency(val, currencySymbol)}
        </span>
      </div>
    </div>
  );
};

const ZonalPerBarChart: React.FC<StateBarChartProps> = ({
  data,
  title,
  currencySymbol = "₦",
  className,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const maxVal =
    Array.isArray(data) && data.length > 0
      ? Math.max(
          ...data
            .map((d) => d.per_capita ?? 0)
            .filter((v): v is number => typeof v === "number"),
          0
        )
      : 0;

  const getShadeIndex = (value: number) => {
    if (maxVal === 0) return 0;
    return Math.min(
      blueShades.length - 1,
      Math.max(0, Math.floor((value / maxVal) * (blueShades.length - 1)))
    );
  };

  return (
    <div className={className}>
      {title && (
        <div className="mb-4 pb-3 border-b border-emerald-950/10 text-lg font-bold text-[#0B3D17]">
          {title}
        </div>
      )}
      <ResponsiveContainer width="100%" height={360}>
        <BarChart
          data={data}
          margin={{ top: 28, right: 20, left: 6, bottom: 20 }}
          barCategoryGap="24%"
        >
          <defs>
            {blueShades.map((hex, i) => (
              <linearGradient
                key={i}
                id={`zpc-${uid}-${i}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={hex} stopOpacity={1} />
                <stop offset="100%" stopColor={hex} stopOpacity={0.72} />
              </linearGradient>
            ))}
          </defs>

          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="rgba(11, 61, 23, 0.08)" />
          <XAxis
            dataKey="state"
            tick={{ fontSize: 11, fontWeight: 600, fill: "#354E3C" }}
            interval={0}
            angle={-18}
            textAnchor="end"
            height={52}
            axisLine={{ stroke: "rgba(11, 61, 23, 0.12)" }}
            tickLine={false}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#55615B", fontWeight: 500 }}
            domain={[0, Math.ceil((maxVal || 100) * 1.18)]}
            tickFormatter={(val) =>
              val >= 1e6
                ? `${currencySymbol}${(val / 1e6).toFixed(1)}M`
                : val >= 1e3
                  ? `${currencySymbol}${(val / 1e3).toFixed(0)}K`
                  : `${currencySymbol}${val.toFixed(0)}`
            }
          />
          <Tooltip
            content={(props) => (
              <TooltipContent {...props} currencySymbol={currencySymbol} />
            )}
            cursor={{ fill: "rgba(16, 185, 129, 0.08)", radius: 8 }}
          />
          <Bar dataKey="per_capita" radius={[10, 10, 0, 0]} maxBarSize={46}>
            {data.map((entry, idx) => (
              <Cell
                key={`cell-${idx}`}
                fill={`url(#zpc-${uid}-${getShadeIndex(Number(entry.per_capita) || 0)})`}
              />
            ))}
            <LabelList
              dataKey="per_capita"
              position="top"
              formatter={(label) => {
                if (typeof label === "number") {
                  return currencySymbol + formatNumber(Number(label.toFixed(0)));
                }
                if (typeof label === "string") {
                  const num = Number(label);
                  return !isNaN(num) ? currencySymbol + formatNumber(Number(num.toFixed(0))) : label;
                }
                return label;
              }}
              style={{ fill: "#0B3D17", fontWeight: 700, fontSize: 11 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ZonalPerBarChart;
