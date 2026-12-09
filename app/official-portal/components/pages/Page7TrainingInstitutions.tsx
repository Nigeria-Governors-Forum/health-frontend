"use client";

import React from "react";
import { SHP_QUOTAS, SHP_TRAINING } from "../../data/shpData";
import { fmt, isNum } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CalcOutput,
  CommentButton,
  PageFrame,
  ShpInput,
} from "../ShpFieldHelpers";
import { ThHeader } from "./ShpTableShared";

export default function Page7TrainingInstitutions({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { portalState, calc } = useOfficialPortal();
  const numv = (id: string): number =>
    isNum(portalState.values[id]) ? (portalState.values[id] as number) : 0;

  return (
    <PageFrame
      pid="p7"
      preview={preview}
      guide="NGF has pre-filled the training institutions and admission quotas. Confirm them, or comment on any figure that has changed."
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-[15px]">
            <thead>
              <tr>
                <ThHeader text="Health training institutions" src="ngf" />
                <ThHeader text="Public" />
                <ThHeader text="Private" />
                <ThHeader text="Total" src="calc" />
              </tr>
            </thead>
            <tbody>
              {SHP_TRAINING.map((t, i) => (
                <tr key={t[0]}>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    {t[0]}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left">
                    <div className="flex items-center gap-1.5">
                      <ShpInput id={`tr${i}_pub`} preview={preview} />
                      <CommentButton
                        target={`f:tr${i}_pub`}
                        label={`${t[0]} (Public)`}
                        preview={preview}
                      />
                    </div>
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left">
                    <div className="flex items-center gap-1.5">
                      <ShpInput id={`tr${i}_pvt`} preview={preview} />
                      <CommentButton
                        target={`f:tr${i}_pvt`}
                        label={`${t[0]} (Private)`}
                        preview={preview}
                      />
                    </div>
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left font-bold tabular-nums">
                    {fmt(numv(`tr${i}_pub`) + numv(`tr${i}_pvt`))}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-bold bg-[#F3F8F2]">
                <td className="py-2.5 px-3">Total</td>
                <td className="py-2.5 px-3 text-left">
                  <CalcOutput text={fmt(calc.tr_pub)} />
                </td>
                <td className="py-2.5 px-3 text-left">
                  <CalcOutput text={fmt(calc.tr_pvt)} />
                </td>
                <td className="py-2.5 px-3 text-left">
                  <CalcOutput text={fmt(calc.tr_pub + calc.tr_pvt)} />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div>
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-[15px]">
              <thead>
                <tr>
                  <ThHeader text="Institution" src="ngf" />
                  <ThHeader text="Programme" />
                  <ThHeader text="Admission quota" src="ngf" />
                  <th className="bg-[#0B3D17] rounded-tr-[10px]" />
                </tr>
              </thead>
              <tbody>
                {SHP_QUOTAS.map((q, i) => (
                  <tr key={q[1]}>
                    <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-[#55615B]">
                      {q[0]}
                    </td>
                    <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                      {q[1]}
                    </td>
                    <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left">
                      <ShpInput id={`q${i}`} preview={preview} />
                    </td>
                    <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                      <CommentButton
                        target={`f:q${i}`}
                        label={q[1]}
                        preview={preview}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-bold bg-[#F3F8F2]">
                  <td className="py-2.5 px-3" />
                  <td className="py-2.5 px-3">Total</td>
                  <td className="py-2.5 px-3 text-left">
                    <CalcOutput text={fmt(calc.q_tot)} />
                  </td>
                  <td className="py-2.5 px-3" />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
      <ShpInput id="rev_p7" preview={preview} />
    </PageFrame>
  );
}
