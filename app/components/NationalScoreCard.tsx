"use client";

import React from "react";

export type StatusKey = 1 | 0;

export interface StatusMappingEntry {
  label: string;
  colorClass: string;
}

export interface StatusMapping {
  1: StatusMappingEntry;
  0: StatusMappingEntry;
}

export interface ScorecardItem {
  [key: string]: unknown;
  id?: number | string;
  zone?: string;
  state?: string;
  name?: string;
  round?: string;
  year?: number | string;
  indicator?: string;
  status?: string;
  value?: number | string;
}

export interface ScorecardTableProps {
  title: string;
  data: Record<string, ScorecardItem[]>; // { Abia: [...], Adamawa: [...] }
  statusMapping?: StatusMapping;
}

const defaultStatusMapping: StatusMapping = {
  1: { label: "Yes", colorClass: "bg-green-600" },
  0: { label: "No", colorClass: "bg-red-500" },
};

interface StatusCircleProps {
  value?: number;
  mapping: StatusMapping;
}

const StatusCircle: React.FC<StatusCircleProps> = ({
  value,
  mapping = defaultStatusMapping,
}) => {
  const key: StatusKey = value === 1 ? 1 : 0;
  const { label, colorClass } = mapping[key];

  return (
    <div className="flex items-center justify-center">
      <span className={`inline-block h-4 w-4 rounded-full ${colorClass}`} />
      <span className="sr-only">{label}</span>
    </div>
  );
};

const NationalScorecardTable: React.FC<ScorecardTableProps> = ({
  title,
  data,
  statusMapping = defaultStatusMapping,
}) => {
  // 1) collect all unique indicators from the data
  const uniqueIndicators = Array.from(
    new Set(
      Object.values(data).flatMap((records) =>
        records.map((r) => r.indicator?.trim()),
      ),
    ),
  ).filter(Boolean) as string[];

  // 2) define columns: first column is "State", rest are indicators
  const columns = [
    { key: "state", label: "State", type: "text" as const },
    ...uniqueIndicators.map((indicator) => ({
      key: indicator.replace(/\s+/g, "_").toLowerCase(), // normalized key
      label: indicator,
      type: "status" as const,
    })),
  ];

  // 3) transform rows: map indicator → status
  const rows = Object.entries(data).map(([state, records]) => {
    const row: Record<string, any> = { state };
    records.forEach((r) => {
      const key = r.indicator?.trim().replace(/\s+/g, "_").toLowerCase();
      if (key) row[key] = r.value;
    });
    return row;
  });

  return (
    <div className="ngf-glass-panel max-w-full rounded-3xl p-5 sm:p-6 text-[#0E2416]">
      <h2 className="text-lg font-bold mb-4 capitalize text-[#0B3D17]">{title}</h2>

      <div className="overflow-x-auto max-w-full">
        <table className="min-w-[600px] w-full border-collapse">
          <thead>
            <tr className="bg-green-800 text-white">
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 text-left font-semibold">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={idx}
                className="even:bg-gray-100 odd:bg-white border-t border-green-700"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-3 text-center break-words"
                  >
                    {col.type === "status" ? (
                      <StatusCircle
                        value={row[col.key]}
                        mapping={statusMapping}
                      />
                    ) : (
                      <span className="font-medium">{row[col.key]}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="mt-6 flex gap-4 justify-center">
        {Object.entries(statusMapping).map(([key, { label, colorClass }]) => (
          <div key={key} className="flex items-center gap-2">
            <span
              className={`inline-block h-4 w-4 rounded-full ${colorClass}`}
            />
            <span className="text-sm font-medium">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NationalScorecardTable;
