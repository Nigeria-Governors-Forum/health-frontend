// "use client";

// import React from "react";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   Cell,
//   LabelList,
// } from "recharts";

// export interface StateValue {
//   color?: string;
//   budget?: number;
//   id?: number | string;
//   indicator?: string;
//   lga?: string;
//   per_capita?: number;
//   population?: number;
//   state?: string;
//   year?: number;
//   zone?: string;
// }

// export interface LgaPerCapitaBarChartProps {
//   data: StateValue[];
//   title?: string;
//   currencySymbol?: string;
//   className?: string;
//   barColor?: string;
//   max?: number; // global max if given
//   autoScale?: boolean; // 👈 new toggle
//   showValueSuffix?: string;
// }

// const defaultColors = ["#2563EB"];

// const formatCurrency = (val: number, symbol = "₦") =>
//   symbol + val.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// const TooltipContent: React.FC<any> = ({
//   active,
//   payload,
//   label,
//   currencySymbol,
//   suffix,
// }) => {
//   if (!active || !payload || !payload.length) return null;
//   const entry = payload[0].payload as StateValue;
//   return (
//     <div className="bg-black shadow rounded p-2 text-sm border border-gray-200">
//       <div className="font-semibold mb-1">{entry.lga ?? entry.state}</div>
//       <div>
//         {formatCurrency(Number(entry.population ?? 0), currencySymbol)}
//         {suffix}
//       </div>
//     </div>
//   );
// };

// const LgaPerCapitaBarChart: React.FC<LgaPerCapitaBarChartProps> = ({
//   data,
//   title,
//   currencySymbol = "₦",
//   className = "",
//   barColor = "#2563EB",
//   max,
//   autoScale = true,
//   showValueSuffix = "",
// }) => {
//   const effectiveMax = autoScale
//     ? Math.max(...data.map((d) => Number(d.per_capita) || 0), 0)
//     : max && max > 0
//       ? max
//       : Math.max(...data.map((d) => Number(d.per_capita) || 0), 0);

//   return (
//     <div className={className}>
//       {title && (
//         <div className="text-lg font-semibold mb-2 text-green-700">
//           {title}
//         </div>
//       )}
//       <div className="w-full h-[500px]">
//         <ResponsiveContainer width="100%" height="100%">
//           <BarChart
//             key={data.map((item) => item?.id).join("-")}
//             data={data}
//             layout="vertical"
//             margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
//             barCategoryGap="20%"
//           >
//             <XAxis
//               type="number"
//               domain={[0, Math.ceil(effectiveMax * 1.05)]}
//               hide
//             />
//             <YAxis
//               dataKey="lga"
//               type="category"
//               width={120}
//               tick={{ fontSize: 14, fontWeight: 600 }}
//               axisLine={false}
//               tickLine={false}
//               interval={0}
//             />
//             <Tooltip
//               content={(props) => (
//                 <TooltipContent
//                   {...props}
//                   currencySymbol={currencySymbol}
//                   suffix={showValueSuffix}
//                 />
//               )}
//               wrapperStyle={{ outline: "none" }}
//             />
//             <Bar
//               dataKey="per_capita"
//               isAnimationActive={false}
//               maxBarSize={24}
//               background={{ fill: "#f3f4f6" }}
//             >
//               {data.map((entry, idx) => {
//                 const color =
//                   entry.color ||
//                   defaultColors[idx % defaultColors.length] ||
//                   barColor;
//                 return <Cell key={`cell-${entry.id}-${idx}`} fill={color} />;
//               })}
//               <LabelList
//                 dataKey="Per_Capita"
//                 position="right"
//                 formatter={(v: any) =>
//                   `${formatCurrency(Number(v || 0), currencySymbol)}${showValueSuffix}`
//                 }
//                 style={{ fill: "#1f2d3a", fontWeight: 600, fontSize: 12 }}
//               />
//             </Bar>
//           </BarChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   );
// };

// export default LgaPerCapitaBarChart;

"use client";
import React from "react";
import { FiInfo } from "react-icons/fi";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

export interface StateValue {
  color?: string;
  budget?: number;
  id?: number | string;
  indicator?: string;
  lga?: string;
  per_capita?: number;
  population?: number;
  state?: string;
  year?: number;
  zone?: string;
}

export interface LgaPerCapitaBarChartProps {
  data: StateValue[];
  title?: string;
  currencySymbol?: string;
  className?: string;
  barColor?: string;
  max?: number;
  autoScale?: boolean;
  showValueSuffix?: string;
  totalCount?: number;
  subtitle?: string;
}

const formatCurrency = (val: number, symbol = "₦") =>
  symbol + Math.round(val).toLocaleString("en-US");

const TooltipContent: React.FC<any> = ({
  active,
  payload,
  currencySymbol,
  suffix,
}) => {
  if (!active || !payload || !payload.length) return null;
  const entry = payload[0].payload as StateValue;
  return (
    <div className="rounded-2xl bg-[#0B3D17]/95 backdrop-blur-md shadow-xl px-3.5 py-2.5 text-xs border border-white/15 text-white min-w-[160px]">
      <div className="font-bold mb-1 text-[#F6DE9C]">{entry.lga ?? entry.state}</div>
      <div className="text-emerald-100 font-semibold tabular-nums">
        {formatCurrency(Number(entry.per_capita ?? 0), currencySymbol)}
        {suffix}
      </div>
    </div>
  );
};

const ROW_HEIGHT = 48;
const BAR_HEIGHT = 16;

const LgaPerCapitaBarChart: React.FC<LgaPerCapitaBarChartProps> = ({
  data,
  title,
  currencySymbol = "₦",
  className = "",
  barColor = "#2563EB",
  max,
  autoScale = true,
  showValueSuffix = "",
  totalCount,
  subtitle,
}) => {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const labelWidth = isMobile ? 90 : 130;
  const valueWidth = isMobile ? 80 : 120;

  const effectiveMax = autoScale
    ? Math.max(...data.map((d) => Number(d.per_capita) || 0), 0)
    : max && max > 0
      ? max
      : Math.max(...data.map((d) => Number(d.per_capita) || 0), 0);

  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const barGradId = `lga-pc-grad-${uid}`;
  const chartHeight = data.length * ROW_HEIGHT;

  return (
    <div
      className={`ngf-glass-panel relative rounded-3xl overflow-hidden ${className}`}
    >
      {/* Header */}
      {title && (
        <div className="flex items-center gap-2 px-5 py-4 border-b border-emerald-950/10">
          {/* Icon */}
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/80 border border-emerald-200/70 flex items-center justify-center shadow-xs">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0B5D1E"
              strokeWidth="2"
            >
              <rect x="2" y="3" width="20" height="18" rx="2" />
              <path d="M8 10h8M8 14h5" />
            </svg>
          </div>
          <span className="font-bold text-[#0B3D17] text-base">{title}</span>
          {/* Info icon */}
          <div className="group relative flex items-center">
            <FiInfo className="cursor-pointer text-green-900" size={20} />
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-max max-w-xs -translate-x-1/2 scale-95 rounded-lg bg-gray-900 px-3 py-1.5 text-center text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 z-50">
              {subtitle || "LGA per capita data."}
              <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
            </span>
          </div>

          {/* Total badge */}
          {totalCount !== undefined && (
            <span className="ml-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
              {totalCount} Total
            </span>
          )}
        </div>
      )}

      {/* Column headers */}
      <div
        className="flex items-center justify-between bg-emerald-50/60 border-b border-emerald-950/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B3D17]"
        style={{ paddingLeft: 16, paddingRight: 16 }}
      >
        <div style={{ width: labelWidth }}>LGA</div>
        <div>Amount</div>
      </div>

      {/* Rows + aligned label overlay */}
      <div className="relative" style={{ height: chartHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            key={data.map((item) => item?.id).join("-")}
            data={data}
            layout="vertical"
            margin={{
              top: 0,
              right: valueWidth,
              left: labelWidth,
              bottom: 0,
            }}
            barCategoryGap="40%"
          >
            <defs>
              <linearGradient id={barGradId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={barColor} stopOpacity={0.78} />
                <stop offset="100%" stopColor={barColor} stopOpacity={1} />
              </linearGradient>
            </defs>
            <XAxis
              type="number"
              domain={[0, Math.ceil(effectiveMax * 1.05)]}
              hide
            />
            <YAxis
              dataKey="lga"
              type="category"
              width={0}
              tick={false}
              axisLine={false}
              tickLine={false}
              interval={0}
            />
            <Tooltip
              content={(props) => (
                <TooltipContent
                  {...props}
                  currencySymbol={currencySymbol}
                  suffix={showValueSuffix}
                />
              )}
              wrapperStyle={{ outline: "none" }}
              cursor={{ fill: "transparent" }}
            />
            <Bar
              dataKey="per_capita"
              isAnimationActive={false}
              maxBarSize={BAR_HEIGHT}
              background={{ fill: "rgba(11, 93, 30, 0.08)", radius: 10 } as any}
              radius={[10, 10, 10, 10]}
            >
              {data.map((entry, idx) => (
                <Cell
                  key={`cell-${entry.id}-${idx}`}
                  fill={entry.color || `url(#${barGradId})`}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Overlay: LGA labels (left) + value labels (right) */}
        <div className="absolute inset-0 pointer-events-none">
          {data.map((entry, idx) => (
            <div
              key={`label-${entry.id}-${idx}`}
              className="flex items-center justify-between pointer-events-auto hover:bg-emerald-50/75 hover:ring-1 hover:ring-emerald-200/80 rounded-xl transition-colors cursor-pointer group"
              style={{ height: ROW_HEIGHT, paddingLeft: 16, paddingRight: 16 }}
            >
              <span
                className="text-xs sm:text-sm font-semibold text-[#1E3B28] group-hover:text-[#0B3D17] truncate"
                style={{ width: labelWidth }}
              >
                {entry.lga ?? entry.state}
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#0B3D17] tabular-nums shrink-0">
                {formatCurrency(Number(entry.per_capita ?? 0), currencySymbol)}
                {showValueSuffix}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LgaPerCapitaBarChart;
