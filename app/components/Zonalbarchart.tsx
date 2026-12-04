"use client";

import React, { useId, useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
    LabelList,
} from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BarDataPoint {
    /** X-axis label (e.g. state name) */
    label: string;
    /** For simple mode: just pass `value`. For stacked mode: pass keys matching series[].key */
    value?: number;
    [key: string]: number | string | undefined;
}

export interface BarSeries {
    key: string;
    label: string;
    color: string;
}

export interface ZonalBarChartProps {
    /** Zone/group title shown top-left */
    title?: string;
    data: BarDataPoint[];
    /**
     * Controls the chart mode:
     * - `simple` — single bar per label using `d.value`, colored with `simpleColor`
     * - `stacked` — stacked bars using `series` keys
     */
    variant?: "simple" | "stacked";
    /** Color used in simple mode. Default: #2563EB */
    simpleColor?: string;
    /** Series config for stacked mode */
    series?: BarSeries[];
    /** Show legend (stacked mode only). Default: true */
    showLegend?: boolean;
    /** Show value labels inside each bar segment. Default: true for stacked, false for simple */
    showLabels?: boolean;
    height?: number;
    className?: string;
    /** Corner radius of the bars. Number or [topLeft, topRight, bottomLeft, bottomRight]. Default: [6, 6, 0, 0] */
    radius?: number | [number, number, number, number];
}

// ─── Custom tooltip ──────────────────────────────────────────────────────────

function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    const total = payload.reduce((acc: number, item: any) => acc + (Number(item?.value) || 0), 0);
    return (
        <div className="rounded-2xl border border-white/15 bg-[#0B3D17]/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl text-xs text-white min-w-[160px]">
            <p className="mb-1.5 font-bold text-[#F6DE9C] border-b border-white/10 pb-1">{label}</p>
            <div className="space-y-1">
                {[...payload].reverse().map((p: any) => (
                    <div key={p.dataKey} className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-emerald-100">
                            <span
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: p.fill?.startsWith("url") ? "#34D399" : p.fill }}
                            />
                            {p.name}:
                        </span>
                        <strong className="tabular-nums text-white">{p.value}</strong>
                    </div>
                ))}
                {payload.length > 1 && (
                    <div className="flex items-center justify-between gap-3 pt-1 mt-1 border-t border-white/10 text-emerald-200">
                        <span>Total:</span>
                        <strong className="tabular-nums text-white">{total}</strong>
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Custom bar shape with rounded top ───────────────────────────────────────

function RoundedTopBar(props: any) {
    const { x, y, width, height, fill, isTop, hovered } = props;
    if (!height || height <= 0) return null;
    const radius = isTop ? 6 : 0;
    const opacity = hovered ? 0.8 : 1;

    return (
        <path
            d={`
        M ${x},${y + radius}
        Q ${x},${y} ${x + radius},${y}
        L ${x + width - radius},${y}
        Q ${x + width},${y} ${x + width},${y + radius}
        L ${x + width},${y + height}
        L ${x},${y + height}
        Z
      `}
            fill={fill}
            opacity={opacity}
            style={{ transition: "opacity 0.15s" }}
        />
    );
}

// ─── Legend ──────────────────────────────────────────────────────────────────

function ChartLegend({ series }: { series: BarSeries[] }) {
    return (
        <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
            {series.map((s) => (
                <div key={s.key} className="flex items-center gap-1.5 text-xs text-gray-600">
                    <span
                        className="h-3 w-5 rounded-sm shrink-0"
                        style={{ backgroundColor: s.color }}
                    />
                    {s.label}
                </div>
            ))}
        </div>
    );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function ZonalBarChart({
    title,
    data,
    variant = "simple",
    simpleColor = "#0B5D1E",
    series = [],
    showLegend = true,
    showLabels,
    height = 340,
    className = "",
    radius = [10, 10, 0, 0],
}: ZonalBarChartProps) {
    const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const simpleGradId = `zbc-grad-${uid}`;

    const isStacked = variant === "stacked";
    const displayLabels = showLabels ?? isStacked;

    return (
        <div className={`ngf-glass-panel w-full rounded-3xl p-5 sm:p-6 ${className}`}>
            {title && (
                <p className="mb-4 pb-3 border-b border-emerald-950/10 text-base sm:text-lg font-bold text-[#0B3D17]">
                    {title}
                </p>
            )}

            <ResponsiveContainer width="100%" height={height}>
                <BarChart
                    data={data}
                    margin={{ top: 28, right: 16, left: 8, bottom: 12 }}
                    barCategoryGap="24%"
                    onMouseLeave={() => setHoveredLabel(null)}
                >
                    <defs>
                        <linearGradient id={simpleGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={simpleColor} stopOpacity={1} />
                            <stop offset="100%" stopColor={simpleColor} stopOpacity={0.72} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="rgba(11, 61, 23, 0.08)" />
                    <XAxis
                        dataKey="label"
                        interval={0}
                        angle={-16}
                        textAnchor="end"
                        height={50}
                        axisLine={{ stroke: "rgba(11, 61, 23, 0.12)" }}
                        tickLine={false}
                        tick={{ fontSize: 11, fontWeight: 600, fill: "#354E3C" }}
                        dy={6}
                    />
                    <YAxis
                        hide
                        domain={[0, (max: number) => Math.ceil((max || 10) * 1.15)]}
                    />
                    <Tooltip
                        content={<CustomTooltip />}
                        cursor={{ fill: "rgba(16, 185, 129, 0.08)", radius: 8 }}
                    />

                    {/* ── Simple mode ── */}
                    {!isStacked && (
                        <Bar
                            dataKey="value"
                            name={title || "Value"}
                            radius={radius}
                            maxBarSize={48}
                            onMouseEnter={(_: any, __: number, e: any) => {
                                const label = e?.activePayload?.[0]?.payload?.label;
                                if (label) setHoveredLabel(label);
                            }}
                        >
                            {data.map((d) => (
                                <Cell
                                    key={d.label}
                                    fill={`url(#${simpleGradId})`}
                                    opacity={
                                        hoveredLabel && hoveredLabel !== d.label ? 0.45 : 1
                                    }
                                    style={{ transition: "opacity 0.15s", cursor: "pointer" }}
                                    onMouseEnter={() => setHoveredLabel(d.label)}
                                    onMouseLeave={() => setHoveredLabel(null)}
                                />
                            ))}
                            <LabelList
                                dataKey="value"
                                position="top"
                                formatter={(val: any) => {
                                    const num = Number(val);
                                    return isNaN(num) ? String(val || "") : num.toLocaleString();
                                }}
                                style={{ fill: "#0B3D17", fontWeight: 700, fontSize: 11 }}
                            />
                        </Bar>
                    )}

                    {/* ── Stacked mode ── */}
                    {isStacked &&
                        series.map((s, idx) => {
                            const isTopSeries = idx === series.length - 1;
                            return (
                                <Bar
                                    key={s.key}
                                    dataKey={s.key}
                                    stackId="a"
                                    fill={s.color}
                                    name={s.label}
                                    maxBarSize={52}
                                    shape={(props: any) => (
                                        <RoundedTopBar
                                            {...props}
                                            isTop={isTopSeries}
                                            hovered={
                                                hoveredLabel !== null &&
                                                hoveredLabel !== props?.label
                                            }
                                        />
                                    )}
                                    onMouseEnter={(_: any, __: number, e: any) => {
                                        const label = e?.activePayload?.[0]?.payload?.label;
                                        if (label) setHoveredLabel(label);
                                    }}
                                    onMouseLeave={() => setHoveredLabel(null)}
                                >
                                    {displayLabels && (
                                        <LabelList
                                            dataKey={s.key}
                                            position="center"
                                            style={{
                                                fill: "#fff",
                                                fontSize: 11,
                                                fontWeight: 600,
                                                pointerEvents: "none",
                                            }}
                                            formatter={(v: any) => (v > 0 ? v : "")}
                                        />
                                    )}
                                </Bar>
                            );
                        })}
                </BarChart>
            </ResponsiveContainer>

            {isStacked && showLegend && series.length > 0 && (
                <ChartLegend series={series} />
            )}
        </div>
    );
}