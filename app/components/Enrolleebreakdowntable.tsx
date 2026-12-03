"use client";

import React from "react";
import { FiInfo } from "react-icons/fi";

export interface BreakdownRow {
  id?: number;
  label: string;
  value: number | string;
  isTotal?: boolean;
}

export interface EnrolleeBreakdownTableProps {
  title?: string;
  data: BreakdownRow[];
  className?: string;
  subtitle?: string;
}

function formatNumber(value?: number | string) {
  if (value === undefined || value === null || value === "") return "N/A";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return String(value);
  return num.toLocaleString("en-US");
}

const EnrolleeBreakdownTable: React.FC<EnrolleeBreakdownTableProps> = ({
  title = "Enrollee Breakdown",
  data,
  className = "",
  subtitle,
}) => {
  return (
    <div
      className={`ngf-glass-panel w-full rounded-3xl p-5 sm:p-6 ${className}`}
    >
      {/* Title */}
      <div className="mb-4 flex items-center gap-1.5">
        <h2 className="text-base font-bold text-[#0B3D17] sm:text-lg">{title}</h2>
        <div className="group relative flex items-center">
          <FiInfo className="cursor-pointer text-[#0B5D1E]" size={15} />
          <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-max max-w-xs -translate-x-1/2 scale-95 rounded-lg bg-gray-900 px-3 py-1.5 text-center text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 z-50">
            {subtitle || "Breakdown of enrollees across categories."}
            <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
          </span>
        </div>
      </div>

      {/* Column headers */}
      <div className="mb-2.5 flex gap-2.5">
        <div className="flex flex-1 items-center gap-4 rounded-full bg-gradient-to-r from-[#0B5D1E] to-[#137A2D] px-5 py-3 text-sm font-semibold text-white shadow-xs">
          <span>Breakdown</span>
        </div>
        <div className="flex w-44 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#0B5D1E] to-[#137A2D] px-5 py-3 text-sm font-semibold text-white shadow-xs">
          Number
        </div>
      </div>

      {/* Rows */}
      <div className="flex flex-col gap-2">
        {data.map((row, i) => {
          const isTotalRow = !!row.isTotal;
          const sn = String(i + 1).padStart(2, "0");

          return (
            <div
              key={row.id ?? `${row.label}-${i}`}
              className="flex gap-2.5"
            >
              {/* Label cell */}
              <div className="flex flex-1 items-center gap-4 rounded-full bg-green-50 px-5 py-3">
                {!isTotalRow ? (
                  <>
                    <span className="text-sm font-medium text-gray-700">
                      {row.label}
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-bold text-gray-800">
                    Total
                  </span>
                )}
              </div>

              {/* Value cell */}
              <div
                className={`flex w-44 shrink-0 items-center justify-center rounded-full bg-green-50 px-5 py-3 ${isTotalRow
                  ? "text-base font-bold text-gray-800"
                  : "text-sm font-medium text-gray-700"
                  }`}
              >
                {formatNumber(row.value)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EnrolleeBreakdownTable;