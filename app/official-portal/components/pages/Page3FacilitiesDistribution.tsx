"use client";

import React from "react";
import { FiHome } from "react-icons/fi";
import { fmt } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CommentButton,
  FieldLabel,
  PageFrame,
  ShpInput,
  StatTile,
} from "../ShpFieldHelpers";

export default function Page3FacilitiesDistribution({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { calc } = useOfficialPortal();
  const levelCards: Array<{
    key: "pri" | "sec" | "ter";
    name: string;
    total: number;
  }> = [
      { key: "pri", name: "Primary", total: calc.fac_pri },
      { key: "sec", name: "Secondary", total: calc.fac_sec },
      { key: "ter", name: "Tertiary", total: calc.fac_ter },
    ];

  return (
    <PageFrame
      pid="p3"
      preview={preview}
      guide="Enter facilities by level of care and ownership. Row and column totals and facilities per 10,000 population (truncated to a whole number) are calculated."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <StatTile id="fac_tot" icon={<FiHome size={19} />} preview={preview} />
        <StatTile id="fac_10k" icon={<FiHome size={19} />} preview={true} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {levelCards.map((card) => (
          <div
            key={card.key}
            className="border-[1.5px] border-[#D7DFD9] rounded-xl p-3 bg-white"
          >
            <h4 className="flex items-center gap-2 text-[#0B3D17] font-bold text-base mb-2">
              <FiHome className="text-[#017F01]" size={19} />
              {card.name}
            </h4>
            <div className="grid grid-cols-[1fr_105px_32px] items-center gap-1.5 py-1.5 border-b border-dashed border-[#D7DFD9]">
              <FieldLabel id={`fac_${card.key}_pub`} text="Public" />
              <ShpInput id={`fac_${card.key}_pub`} preview={preview} />
              <CommentButton
                target={`f:fac_${card.key}_pub`}
                label={`${card.name} public`}
                preview={preview}
              />
            </div>
            <div className="grid grid-cols-[1fr_105px_32px] items-center gap-1.5 py-1.5 border-b border-dashed border-[#D7DFD9]">
              <FieldLabel id={`fac_${card.key}_pvt`} text="Private" />
              <ShpInput id={`fac_${card.key}_pvt`} preview={preview} />
              <CommentButton
                target={`f:fac_${card.key}_pvt`}
                label={`${card.name} private`}
                preview={preview}
              />
            </div>
            <div className="flex items-center justify-between pt-2 font-bold">
              <span>Total</span>
              <span className="bg-[#017F01] text-white rounded-2xl px-3 py-0.5 text-sm tabular-nums">
                {fmt(card.total)}
              </span>
            </div>
          </div>
        ))}

        <div className="border-[1.5px] border-[#D7DFD9] rounded-xl p-3 bg-[#F3F8F2]">
          <h4 className="text-[#0B3D17] font-bold text-base mb-2">Total</h4>
          <div className="flex items-center justify-between py-2 border-b border-dashed border-[#D7DFD9]">
            <span>Public</span>
            <span className="bg-[#017F01] text-white rounded-2xl px-3 py-0.5 text-sm font-bold tabular-nums">
              {fmt(calc.fac_pub)}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-dashed border-[#D7DFD9]">
            <span>Private</span>
            <span className="bg-[#017F01] text-white rounded-2xl px-3 py-0.5 text-sm font-bold tabular-nums">
              {fmt(calc.fac_pvt)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2.5 font-bold">
            <span>All</span>
            <span className="bg-[#017F01] text-white rounded-2xl px-3 py-0.5 text-sm tabular-nums">
              {calc.fac_tot === null ? "Awaiting entries" : fmt(calc.fac_tot)}
            </span>
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
