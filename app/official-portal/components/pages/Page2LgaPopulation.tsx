"use client";

import React from "react";
import { SHP_FIXED, SHP_LGAS } from "../../data/shpData";
import { fmt, isNum } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CalcOutput,
  CommentButton,
  PageFrame,
  ShpInput,
} from "../ShpFieldHelpers";
import { RecNote, ThHeader } from "./ShpTableShared";

export default function Page2LgaPopulation({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { portalState, calc } = useOfficialPortal();
  const tp = isNum(portalState.values["tpop"])
    ? (portalState.values["tpop"] as number)
    : null;

  let lpopTallyText = `Tally: LGA populations must add up to the total population (${
    tp === null ? "enter it on page 1" : fmt(tp)
  }).`;
  let lpopTallyCls = "text-sm mt-2.5 text-[#55615B]";
  if (tp !== null && calc.lpopAll) {
    if (calc.lpop === tp) {
      lpopTallyText = `✓ LGA populations add up to the total population (${fmt(tp)}).`;
      lpopTallyCls = "text-sm mt-2.5 text-[#155D27] font-semibold";
    } else {
      lpopTallyText = `✗ LGA populations add up to ${fmt(calc.lpop)}, ${fmt(
        Math.abs(calc.lpop - tp),
      )} ${calc.lpop < tp ? "short of" : "more than"} the total population of ${fmt(
        tp,
      )}. This blocks submission.`;
      lpopTallyCls =
        "text-sm mt-2.5 text-[#C62828] font-bold bg-[#FBE6E3] px-3 py-2 rounded-lg";
    }
  }

  return (
    <PageFrame
      pid="p2"
      preview={preview}
      guide="Enter each LGA's population and hard-to-reach wards. The populations must add up to the total population on page 1 before you can submit."
    >
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-[15px]">
          <thead>
            <tr>
              <ThHeader text="S/N" />
              <ThHeader text="Local Government Area" src="ngf" />
              <ThHeader text="Population" src="state" />
              <ThHeader text="Wards in LGA" src="ngf" />
              <ThHeader text="Hard-to-reach wards" src="state" />
              <ThHeader text="Share hard to reach" src="calc" />
              <th className="bg-[#0B3D17] rounded-tr-[10px]" />
            </tr>
          </thead>
          <tbody>
            {SHP_LGAS.map((l, i) => {
              const flagged = calc.byKey["flag_" + l.id] === true;
              const share = calc.byKey["share_" + l.id];
              return (
                <tr key={l.id}>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-[#55615B] font-bold w-11">
                    {String(i + 1).padStart(2, "0")}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <span
                      className={`inline-block py-0.5 px-2.5 rounded ${
                        flagged
                          ? "bg-[#C62828] text-white font-bold"
                          : "text-[#1C2421]"
                      }`}
                    >
                      {l.name}
                    </span>
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-right">
                    <ShpInput
                      id={`lpop_${l.id}`}
                      cls="w-[130px] ml-auto"
                      preview={preview}
                    />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-right">
                    <ShpInput
                      id={`lwd_${l.id}`}
                      cls="w-[100px] ml-auto"
                      preview={preview}
                    />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-right">
                    <ShpInput
                      id={`lhtr_${l.id}`}
                      cls="w-[100px] ml-auto"
                      preview={preview}
                    />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-right tabular-nums">
                    <CalcOutput
                      text={isNum(share) ? Math.round(share) + "%" : ""}
                    />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <CommentButton
                      target={`f:lpop_${l.id}`}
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
              <td className="py-2.5 px-3 text-right">
                <CalcOutput text={fmt(calc.lpop)} />
              </td>
              <td className="py-2.5 px-3 text-right">
                <CalcOutput text={fmt(calc.wards)} />
              </td>
              <td className="py-2.5 px-3 text-right">
                <CalcOutput text={fmt(calc.htr)} />
              </td>
              <td className="py-2.5 px-3" />
              <td className="py-2.5 px-3" />
            </tr>
          </tfoot>
        </table>
      </div>

      <div className={lpopTallyCls}>{lpopTallyText}</div>
      {calc.wardsAll && (
        <div
          className={`text-sm mt-2 px-3 py-2 rounded-lg ${
            calc.wards === SHP_FIXED.wards
              ? "text-[#155D27] font-semibold"
              : "text-[#7a5a06] bg-[#FFF3D1] font-semibold"
          }`}
        >
          {calc.wards === SHP_FIXED.wards
            ? `✓ Wards add up to the state total of ${SHP_FIXED.wards}.`
            : `! Wards add up to ${fmt(calc.wards)}, not ${SHP_FIXED.wards}. Warning only.`}
        </div>
      )}

      <p className="text-sm text-[#55615B] mt-3">
        <i className="inline-block w-3 h-3 rounded-xs bg-[#C62828] mr-1.5 align-middle" />
        Hard-to-reach LGA: 50% or more of its wards are hard to reach.
      </p>
      {!preview && (
        <RecNote>
          Ward counts by LGA should add up to the state total ({SHP_FIXED.wards}),
          shown as a warning.
        </RecNote>
      )}
    </PageFrame>
  );
}
