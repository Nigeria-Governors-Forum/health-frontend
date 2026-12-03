"use client";

import React from "react";
import { FieldSource, TAG_LABELS } from "../../data/shpEngine";

export function ThHeader({ text, src }: { text: string; src?: FieldSource }) {
  return (
    <th className="bg-gradient-to-b from-[#0E4A1C] to-[#0B3D17] text-white text-left font-bold py-3 px-3.5 text-sm align-bottom first:rounded-tl-xl last:rounded-tr-xl border-b border-[#072B10]">
      {text}
      {src && (
        <small className="block font-semibold text-[11px] text-[#F6DE9C] mt-0.5">
          {TAG_LABELS[src]}
        </small>
      )}
    </th>
  );
}

export function RecNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm bg-[#F6F3FA] border-l-4 border-[#6B5AA6] px-3 py-2 rounded-r-lg mt-3.5 text-[#1C2421]">
      <b className="text-[#4b3d86]">Health Team rule / recommendation:</b>{" "}
      {children}
    </p>
  );
}

export function StatusDot({
  color,
}: {
  color: "green" | "red" | "grey" | "none";
}) {
  const cls =
    color === "green"
      ? "bg-[#1E6B1E] border-[#1E6B1E]"
      : color === "red"
        ? "bg-[#D62828] border-[#D62828]"
        : color === "grey"
          ? "bg-[#9AA39E] border-[#9AA39E]"
          : "border-[#c9d1cc]";
  return (
    <i
      className={`inline-block w-4 h-4 rounded-full border-2 align-[-3px] ${cls}`}
    />
  );
}
