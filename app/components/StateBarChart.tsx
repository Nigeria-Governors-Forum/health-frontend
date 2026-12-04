"use client";

import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Legend,
} from "recharts";

export interface StateData {
  state?: string;
  zone?: string;
  public?: string;
  private?: number;
  other?: number;
  total?: number;
  population?: number;
  rate_graph?: number;
  per_capita?: number;
  per_person?: number;
}

interface StateBarChartProps {
  data: StateData[];
  barColor?: string;
  title?: string;
  currencySymbol?: string;
  className?: string;
  xaxis?: string;
  yaxis?: string;
  selectedMetric?: "total" | "per_capita";
}

type TooltipItem = {
  dataKey?: string;
  value?: number | string;
  fill?: string;
  color?: string;
  name?: string;
};

const TooltipContent: React.FC<{
  active?: boolean;
  payload?: readonly TooltipItem[];
  label?: string | number;
}> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-slate-900/95 backdrop-blur-md shadow-xl rounded-xl p-3 text-sm text-white border border-slate-700/50">
      <div className="font-bold text-slate-200 mb-2 border-b border-slate-700/50 pb-1">{label}</div>
      <div className="space-y-1.5 min-w-[200px]">
        {payload.map((item, idx) => {
          const isTotal = item.dataKey === "totalValue";
          const numericValue = Number(item.value ?? 0);
          const formattedVal = isTotal
            ? numericValue.toLocaleString()
            : numericValue.toFixed(2);
          const unit = isTotal ? " Facilities" : " per 10k Pop";

          return (
            <div key={idx} className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.fill || item.color }}
              />
              <span className="text-slate-300">{item.name}:</span>
              <span className="font-semibold text-white ml-auto">
                {formattedVal}{unit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StateBarChart: React.FC<StateBarChartProps> = ({
  data,
  title,
  className,
  selectedMetric = "total",
}) => {
  const processedData = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data.map((d) => {
      const totalValue = Number(d.rate_graph ?? d.total ?? 0);
      let perCapitaValue = Number(d.per_capita ?? d.per_person ?? 0);
      if (!d.per_capita && !d.per_person && d.population && totalValue) {
        // Fallback calculation: per 10,000 population
        perCapitaValue = (totalValue / d.population) * 10000;
      }
      return {
        ...d,
        totalValue,
        perCapitaValue,
      };
    });
  }, [data]);

  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const totalGradId = `sbc-total-${uid}`;
  const capitaGradId = `sbc-capita-${uid}`;

  return (
    <div className={`flex flex-col ${className || ""}`}>
      {title && (
        <div className="mb-3 pb-2 border-b border-emerald-950/10 text-lg font-bold text-[#0B3D17] text-center">
          {title}
        </div>
      )}
      <div className="flex-1 min-h-0 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={processedData}
            margin={{ top: 28, right: 20, left: 20, bottom: 20 }}
            barCategoryGap="24%"
          >
            <defs>
              <linearGradient id={totalGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B5D1E" stopOpacity={1} />
                <stop offset="100%" stopColor="#34D399" stopOpacity={0.85} />
              </linearGradient>
              <linearGradient id={capitaGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C3AED" stopOpacity={1} />
                <stop offset="100%" stopColor="#C084FC" stopOpacity={0.85} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="state"
              tick={{ fontSize: 11, fontWeight: 600, fill: "#354E3C" }}
              interval={0}
              angle={-18}
              textAnchor="end"
              height={54}
              axisLine={{ stroke: "rgba(11, 61, 23, 0.12)" }}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              orientation="left"
              hide
              domain={[0, (max: number) => Math.ceil((max || 10) * 1.15)]}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              hide
              domain={[0, (max: number) => Math.ceil((max || 10) * 1.15)]}
            />
            <Tooltip
              content={(props) => <TooltipContent {...props} />}
              cursor={{ fill: "rgba(16, 185, 129, 0.08)", radius: 8 }}
            />
            <Legend
              verticalAlign="bottom"
              height={32}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: "12px", fontWeight: 600, color: "#0B3D17" }}
            />
            {selectedMetric === "total" ? (
              <Bar
                yAxisId="left"
                dataKey="totalValue"
                name="Total Facilities"
                fill={`url(#${totalGradId})`}
                radius={[10, 10, 0, 0]}
                maxBarSize={48}
              >
                <LabelList
                  dataKey="totalValue"
                  position="top"
                  formatter={(val: unknown) => {
                    const num = Number(val ?? 0);
                    return Number.isNaN(num) ? String(val ?? "") : num.toLocaleString();
                  }}
                  style={{ fill: "#0B3D17", fontWeight: 700, fontSize: 11 }}
                />
              </Bar>
            ) : (
              <Bar
                yAxisId="right"
                dataKey="perCapitaValue"
                name="Per Capita (per 10k Pop)"
                fill={`url(#${capitaGradId})`}
                radius={[10, 10, 0, 0]}
                maxBarSize={48}
              >
                <LabelList
                  dataKey="perCapitaValue"
                  position="top"
                  formatter={(val: unknown) => {
                    const num = Number(val ?? 0);
                    return Number.isNaN(num) ? String(val ?? "") : num.toFixed(2);
                  }}
                  style={{ fill: "#4C1D95", fontWeight: 700, fontSize: 11 }}
                />
              </Bar>
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StateBarChart;
