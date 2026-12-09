"use client";

import React from "react";
import { SHP_INSURANCE, SHP_SCORECARDS } from "../../data/shpData";
import { fmt, fmt1, getScorecardDotColor } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CalcOutput,
  CommentButton,
  FieldLabel,
  PageFrame,
  ShpInput,
} from "../ShpFieldHelpers";
import { StatusDot, ThHeader } from "./ShpTableShared";

export default function ScorecardPageView({
  scId,
  preview = false,
}: {
  scId: string;
  preview?: boolean;
}) {
  const { currentYear, portalState, previousBaseline, calc } = useOfficialPortal();
  const sc = SHP_SCORECARDS.find((s) => s.id === scId);
  if (!sc) return null;

  const pid = `sc_${sc.id}`;

  if (sc.items.length === 0) {
    return (
      <PageFrame pid={pid} preview={preview}>
        <div className="border-2 border-dashed border-[#D7DFD9] rounded-[14px] p-7 text-center text-[#55615B]">
          <h3 className="text-[#0B3D17] font-bold text-lg mb-1.5">
            {sc.name}
          </h3>
          <p className="text-sm">
            The indicator list and validation documents will be added here by
            the Health Team before launch.
          </p>
        </div>
      </PageFrame>
    );
  }

  return (
    <PageFrame
      pid={pid}
      preview={preview}
      guide="Indicators that were green and validated last edition are pre-filled, with the evidence NGF holds beside them. Update the rest. An indicator marked Met needs a validation document before you can submit."
    >
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-[15px]">
          <thead>
            <tr>
              <ThHeader text="Indicator" />
              <th className="bg-[#0B3D17] text-white text-left font-bold py-2.5 px-3 text-sm">
                {currentYear - 1}
              </th>
              <ThHeader text={`${currentYear} status`} />
              <ThHeader text="Validation evidence" />
              <th className="bg-[#0B3D17] text-white text-left font-bold py-2.5 px-3 text-sm">
                Status
              </th>
              <th className="bg-[#0B3D17] rounded-tr-[10px]" />
            </tr>
          </thead>
          <tbody>
            {sc.items.map((it, i) => {
              const statusId = `sc_${sc.id}_${i}`;
              const evId = `ev_${sc.id}_${i}`;
              const dotColor = getScorecardDotColor(
                portalState.values[statusId],
                portalState.values[evId],
              );
              return (
                <tr key={statusId}>
                  <td className="py-2.5 px-3 border-b border-dashed border-[#D7DFD9]">
                    <FieldLabel id={statusId} text={it[0]} />
                  </td>
                  <td className="py-2.5 px-3 border-b border-dashed border-[#D7DFD9] text-left">
                    <StatusDot
                      color={
                        previousBaseline?.scorecardPrev?.[statusId] === "G"
                          ? "green"
                          : previousBaseline?.scorecardPrev?.[statusId] === "R"
                            ? "red"
                            : "none"
                      }
                    />
                  </td>
                  <td className="py-2.5 px-3 border-b border-dashed border-[#D7DFD9]">
                    <ShpInput id={statusId} preview={preview} />
                  </td>
                  <td className="py-2.5 px-3 border-b border-dashed border-[#D7DFD9]">
                    <ShpInput id={evId} preview={preview} />
                  </td>
                  <td className="py-2.5 px-3 border-b border-dashed border-[#D7DFD9] text-left">
                    <StatusDot color={dotColor} />
                  </td>
                  <td className="py-2.5 px-3 border-b border-dashed border-[#D7DFD9]">
                    <CommentButton
                      target={`f:${statusId}`}
                      label={it[0]}
                      preview={preview}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-[#55615B] mt-3 flex flex-wrap items-center gap-3">
        <span>
          <StatusDot color="green" /> Met and validated
        </span>
        <span>
          <StatusDot color="red" /> Not met
        </span>
        <span>
          <StatusDot color="grey" /> Not validated (no document yet)
        </span>
      </p>

      {sc.id === "hi" && (
        <div className="mt-6">
          <h3 className="text-lg font-bold text-[#0B3D17] mb-3">
            Enrollee coverage
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-0 text-[15px]">
                <thead>
                  <tr>
                    <ThHeader text="Scheme" src="ngf" />
                    <ThHeader text="Enrollees" src="state" />
                    <th className="bg-[#0B3D17] rounded-tr-[10px]" />
                  </tr>
                </thead>
                <tbody>
                  {SHP_INSURANCE.map((r, i) => (
                    <tr key={r[0]}>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                        <FieldLabel id={`ins${i}`} text={r[0]} />
                      </td>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-left">
                        <ShpInput
                          id={`ins${i}`}
                          cls="w-[120px]"
                          preview={preview}
                        />
                      </td>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                        <CommentButton
                          target={`f:ins${i}`}
                          label={r[0]}
                          preview={preview}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-bold bg-[#F3F8F2]">
                    <td className="py-2.5 px-3">Grand total</td>
                    <td className="py-2.5 px-3 text-left">
                      <CalcOutput
                        text={calc.ins_tot === null ? "" : fmt(calc.ins_tot)}
                      />
                    </td>
                    <td className="py-2.5 px-3" />
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="border-[1.5px] border-[#D7DFD9] rounded-xl p-5 text-center">
              <div className="text-[44px] font-bold text-[#0B3D17] tabular-nums leading-tight">
                {calc.ins_cov === null ? "—" : `${fmt1(calc.ins_cov)}%`}
              </div>
              <p className="text-sm text-[#1C2421] mt-1">
                of residents covered by at least one form of health insurance
              </p>
            </div>
          </div>
        </div>
      )}
    </PageFrame>
  );
}
