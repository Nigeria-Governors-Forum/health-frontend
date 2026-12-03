"use client";

import React from "react";

interface SelectCardProps {
  title: string;
  options: any[];
  onChange: (value: string) => void;
  defaultValue?: string;
}

const ZoneHealthCard: React.FC<SelectCardProps> = ({
  title,
  options,
  onChange,
  defaultValue = "",
}) => {
  return (
    <div className="ngf-glass-panel rounded-2xl p-4 sm:p-5">
      <h2 className="text-lg font-semibold text-green-800 mb-3 text-center">
        {title}
      </h2>
      <label htmlFor={`select-${title}`} className="text-black pr-5">
        Select a {title}
      </label>
      <select
        id={`select-${title}`}
        value={defaultValue}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-1.5 border rounded-xl border-emerald-950/15 bg-white/85 backdrop-blur-sm text-[#0B5D1E] font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
      >
        <option value="">Select...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ZoneHealthCard;
