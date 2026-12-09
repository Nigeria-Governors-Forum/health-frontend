"use client";

import React from "react";
import { SHP_SERVICES } from "../../data/shpData";
import { fmt, fmt1, isNum } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CalcOutput,
  CommentButton,
  FieldLabel,
  PageFrame,
  ShpInput,
} from "../ShpFieldHelpers";
import { RecNote, ThHeader } from "./ShpTableShared";

export default function Page5ServiceProvision({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { portalState, calc } = useOfficialPortal();
  const groups = Array.from(new Set(SHP_SERVICES.map((s) => s.group)));
  const essentialOverMax = SHP_SERVICES.filter((s) => {
    if (s.group !== "Essential services" || calc.fac_tot === null) return false;
    const val = portalState.values[`svc_${s.id}`];
    return isNum(val) && val > calc.fac_tot;
  });

  return (
    <PageFrame
      pid="p5"
      preview={preview}
      guide="Enter how many facilities provide each service. The percentage is the number ÷ total facilities × 100."
    >
      {groups.map((g) => (
        <div key={g} className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-lg font-bold text-[#0B3D17]">{g}</h3>
            {g === "Essential services" && calc.fac_tot !== null && (
              <span className="text-xs font-semibold text-[#55615B] bg-[#F3F8F2] border border-[#D7DFD9] rounded-full px-2.5 py-0.5">
                Max per service: {fmt(calc.fac_tot)} total facilities
              </span>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] table-fixed border-separate border-spacing-0 text-[15px]">
              <colgroup>
                <col />
                <col className="w-[170px]" />
                <col className="w-[155px]" />
                <col className="w-[60px]" />
              </colgroup>
              <thead>
                <tr>
                  <ThHeader text="Service(s)" />
                  <ThHeader text="Number" src="state" />
                  <ThHeader text="Percentage (%)" src="calc" />
                  <th className="bg-[#0B3D17] rounded-tr-[10px]" />
                </tr>
              </thead>
              <tbody>
                {SHP_SERVICES.filter((s) => s.group === g).map((s) => {
                  const pctVal = calc.byKey["svp_" + s.id];
                  const rawVal = portalState.values[`svc_${s.id}`];
                  const exceedsMax =
                    g === "Essential services" &&
                    calc.fac_tot !== null &&
                    isNum(rawVal) &&
                    rawVal > calc.fac_tot;
                  return (
                    <tr key={s.id}>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                        <FieldLabel id={`svc_${s.id}`} text={s.label} />
                      </td>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left">
                        <ShpInput
                          id={`svc_${s.id}`}
                          cls="w-[130px]"
                          preview={preview}
                        />
                        {exceedsMax && calc.fac_tot !== null && (
                          <div className="text-[11px] font-bold text-[#C62828] mt-1">
                            Max: {fmt(calc.fac_tot)} facilities
                          </div>
                        )}
                      </td>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left tabular-nums">
                        <CalcOutput
                          text={isNum(pctVal) ? fmt1(pctVal) : ""}
                        />
                      </td>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                        <CommentButton
                          target={`f:svc_${s.id}`}
                          label={s.label}
                          preview={preview}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {g === "Essential services" &&
            essentialOverMax.length > 0 &&
            calc.fac_tot !== null && (
              <div className="text-sm mt-2 text-[#C62828] font-bold bg-[#FBE6E3] px-3 py-2 rounded-lg">
                ✗ Essential service counts cannot exceed Total health facilities (
                {fmt(calc.fac_tot)}) for:{" "}
                {essentialOverMax.map((s) => s.label).join(", ")}. This blocks
                submission.
              </div>
            )}
        </div>
      ))}
    </PageFrame>
  );
}
