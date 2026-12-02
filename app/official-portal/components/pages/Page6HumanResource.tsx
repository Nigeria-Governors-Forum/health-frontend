"use client";

import React from "react";
import { FiUsers } from "react-icons/fi";
import { SHP_CADRES } from "../../data/shpData";
import { isNum } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CalcOutput,
  CommentButton,
  FieldLabel,
  PageFrame,
  ShpInput,
  StatTile,
} from "../ShpFieldHelpers";
import { ThHeader } from "./ShpTableShared";

export default function Page6HumanResource({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { calc } = useOfficialPortal();

  return (
    <PageFrame
      pid="p6"
      preview={preview}
      guide="Enter the number of health workers in each cadre. The total and the density per 10,000 population (truncated) are calculated."
    >
      <div className="mb-4 max-w-sm">
        <StatTile id="hw_tot" icon={<FiUsers size={19} />} preview={preview} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-[15px]">
          <thead>
            <tr>
              <ThHeader text="Occupation" src="ngf" />
              <ThHeader text="Number" src="state" />
              <ThHeader text="Density per 10,000 pop." src="calc" />
              <th className="bg-[#0B3D17] rounded-tr-[10px]" />
            </tr>
          </thead>
          <tbody>
            {SHP_CADRES.map((c) => {
              const dVal = calc.byKey["hwd_" + c.id];
              return (
                <tr key={c.id}>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <FieldLabel id={`hw_${c.id}`} text={c.name} />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-right">
                    <ShpInput
                      id={`hw_${c.id}`}
                      cls="w-[130px] ml-auto"
                      preview={preview}
                    />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-right tabular-nums">
                    <CalcOutput text={isNum(dVal) ? String(dVal) : ""} />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <CommentButton
                      target={`f:hw_${c.id}`}
                      label={c.name}
                      preview={preview}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </PageFrame>
  );
}
