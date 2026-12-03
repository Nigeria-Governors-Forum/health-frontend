"use client";

import React from "react";
import { FiSearch, FiInfo } from "react-icons/fi";

export interface SummaryRow {
  id?: number;
  institution: string;
  private?: number | string;
  public?: number | string;
  total?: number | string;
  /** Renders this row bold with no SN number, like the bottom "Total" row in the design */
  isTotal?: boolean;
}

export interface SummaryTableProps {
  title?: string;
  subtitle?: string;
  data: SummaryRow[];
  totalCount?: number;
  pageSize?: number;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

function formatNumber(value?: number | string) {
  if (value === undefined || value === null || value === "") return "N/A";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return String(value);
  return num.toLocaleString("en-US");
}

const HealthCard: React.FC<SummaryTableProps> = ({
  title = "Health Workforce Breakdown",
  subtitle,
  data,
  totalCount,
  pageSize = 10,
  searchValue = "",
  onSearchChange = () => { },
}) => {
  const total = totalCount ?? data.length;

  return (
    <div className="ngf-glass-panel w-full min-w-0 rounded-2xl p-4 sm:rounded-3xl sm:p-6 md:p-7">
      {/* Header */}
      <div className="mb-5 flex min-w-0 flex-col gap-4 sm:mb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="min-w-0 text-lg font-bold leading-snug text-green-700 sm:text-xl">{title}</h2>
            <span className="inline-flex items-center rounded-full bg-green-50 px-3 py-0.5 text-xs font-semibold text-green-700">
              {total - 1} Total
            </span>
            <div className="group relative flex items-center">
              <FiInfo className="cursor-pointer text-gray-300" size={15} />
              <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-max max-w-xs -translate-x-1/2 scale-95 rounded-lg bg-gray-900 px-3 py-1.5 text-center text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 z-50">
                {subtitle || "Health summary details."}
                <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
              </span>
            </div>
          </div>
          {subtitle && <p className="mt-1 text-sm text-gray-400">{subtitle}</p>}
        </div>

        <div className="relative w-full sm:w-64 sm:shrink-0">
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search..."
            className="w-full rounded-full border border-emerald-950/15 bg-white/85 py-2 pl-4 pr-10 text-sm text-[#0E2416] placeholder:text-[#55615B]/70 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
          <FiSearch
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={15}
          />
        </div>
      </div>

      {/* Column headers */}
      <div className="hidden gap-2.5 sm:mb-2.5 sm:grid sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#0B5D1E] to-[#137A2D] px-5 py-3 text-sm font-semibold text-white shadow-xs">
          <span>Institution</span>
        </div>
        <div className="flex items-center justify-center rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white">
          Private
        </div>
        <div className="flex items-center justify-center rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white">
          Public
        </div>
        <div className="flex items-center justify-center rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white">
          Total
        </div>
      </div>

      {/* Rows */}
      <div className="flex flex-col gap-2.5">
        {data.map((row, i) => {
          const totalRow = !!row.isTotal;
          const sn = i + 1;

          return (
            <div
              key={row.id ?? `${row.institution}-${i}`}
              className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-2.5"
            >
              <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-emerald-950/10 bg-white/75 px-4 py-3 sm:justify-start sm:px-5 transition hover:bg-emerald-50/75">
                <span className="text-xs font-medium text-gray-500 sm:hidden">
                  Institution
                </span>
                <span
                  className={`min-w-0 break-words text-right font-semibold text-green-700 sm:text-left ${totalRow ? "text-base text-black" : "text-sm"
                    }`}
                >
                  {totalRow ? "Total" : row.institution}
                </span>
              </div>

              <div
                className={`flex min-w-0 items-center justify-between gap-3 rounded-lg bg-green-50 px-4 py-3 text-gray-700 sm:justify-center sm:px-5 ${totalRow ? "text-base font-bold text-black" : "text-sm font-medium"
                  }`}
              >
                <span className="text-xs font-medium text-gray-500 sm:hidden">
                  Private
                </span>
                {formatNumber(row.private)}
              </div>

              <div
                className={`flex min-w-0 items-center justify-between gap-3 rounded-lg bg-green-50 px-4 py-3 text-gray-700 sm:justify-center sm:px-5 ${totalRow ? "text-base font-bold text-black" : "text-sm font-medium"
                  }`}
              >
                <span className="text-xs font-medium text-gray-500 sm:hidden">
                  Public
                </span>
                {formatNumber(row.public)}
              </div>

              <div
                className={`flex min-w-0 items-center justify-between gap-3 rounded-lg bg-green-50 px-4 py-3 sm:justify-center sm:px-5 ${totalRow
                  ? "text-base font-bold text-black"
                  : "text-sm font-bold text-gray-800"
                  }`}
              >
                <span className="text-xs font-medium text-gray-500 sm:hidden">
                  Total
                </span>
                {formatNumber(row.total)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HealthCard;
