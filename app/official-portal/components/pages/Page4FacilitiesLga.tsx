"use client";

import React from "react";
import { fmt, isNum } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CalcOutput,
  CommentButton,
  PageFrame,
  ShpInput,
} from "../ShpFieldHelpers";
import { RecNote, ThHeader } from "./ShpTableShared";

export default function Page4FacilitiesLga({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { portalState, stateLgas, calc } = useOfficialPortal();

  return (
    <PageFrame
      pid="p4"
      preview={preview}
      guide="Enter the number of facilities in each LGA. Density uses the LGA population from page 2 and is truncated to a whole number, never rounded up."
    >
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-[15px]">
          <thead>
            <tr>
              <ThHeader text="S/N" />
              <ThHeader text="Local Government Area" src="ngf" />
              <ThHeader text="Number of facilities" src="state" />
              <ThHeader text="Population" src="state" />
              <ThHeader text="Density per 10,000" src="calc" />
              <th className="bg-[#0B3D17] rounded-tr-[10px]" />
            </tr>
          </thead>
          <tbody>
            {stateLgas.map((l, i) => {
              const rawPop = portalState.values[`lpop_${l.id}`];
              const lpop = isNum(rawPop) ? rawPop : null;
              const lden = calc.byKey["lden_" + l.id];
              return (
                <tr key={l.id}>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-[#55615B] font-bold w-11">
                    {String(i + 1).padStart(2, "0")}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    {l.name}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left">
                    <ShpInput
                      id={`lfac_${l.id}`}
                      cls="w-[120px]"
                      preview={preview}
                    />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left text-[#55615B] tabular-nums">
                    {lpop !== null ? fmt(lpop) : "From page 2"}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left tabular-nums">
                    <CalcOutput text={isNum(lden) ? String(lden) : ""} />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <CommentButton
                      target={`f:lfac_${l.id}`}
                      label={l.name}
                      preview={preview}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="font-bold bg-[#F3F8F2]">
              <td className="py-2.5 px-3" />
              <td className="py-2.5 px-3">Total</td>
              <td className="py-2.5 px-3 text-left">
                <CalcOutput text={fmt(calc.lfac)} />
              </td>
              <td className="py-2.5 px-3" />
              <td className="py-2.5 px-3" />
              <td className="py-2.5 px-3" />
            </tr>
          </tfoot>
        </table>
      </div>
      {calc.fac_tot !== null && (calc.lfac > calc.fac_tot || calc.lfacAll) && (
        <div
          className={`text-sm mt-2.5 px-3 py-2 rounded-lg font-semibold ${calc.lfacAll && calc.lfac === calc.fac_tot
            ? "text-[#155D27]"
            : "text-[#C62828] bg-[#FFF0EE] border border-[#C62828]/25"
            }`}
        >
          {calc.lfacAll && calc.lfac === calc.fac_tot
            ? `✓ Facilities by LGA add up to the total (${fmt(calc.fac_tot)}).`
            : calc.lfac > calc.fac_tot
              ? `! Facilities by LGA add up to ${fmt(calc.lfac)}, exceeding the total of ${fmt(
                calc.fac_tot,
              )}. Totals must match before saving.`
              : `! Facilities by LGA add up to ${fmt(calc.lfac)}, not ${fmt(
                calc.fac_tot,
              )}. Totals must match before saving.`}
        </div>
      )}
    </PageFrame>
  );
}
