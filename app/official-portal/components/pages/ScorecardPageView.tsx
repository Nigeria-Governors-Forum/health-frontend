"use client";

import React from "react";
import { SHP_INSURANCE, SHP_SCORECARDS } from "../../data/shpData";
import { fmt, fmt1, getScorecardDotColor } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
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

      {sc.id === "hi" && (() => {
        const hasCov = calc.ins_cov !== null && Number.isFinite(calc.ins_cov);
        const rawPct = hasCov ? Math.min(100, Math.max(0, calc.ins_cov as number)) : 0;
        const covPct = Math.round(rawPct * 10) / 10;
        const notCovPct = Math.round((100 - covPct) * 10) / 10;

        // Donut geometry: starts at 3 o'clock (0 rad) going clockwise, matching the diagram
        const cx = 150;
        const cy = 96;
        const rMid = 60;
        const strokeW = 36;
        const circ = 2 * Math.PI * rMid;
        const covLen = (covPct / 100) * circ;
        const covMidDeg = Math.min(Math.max((covPct / 100) * 180, 16), 72);
        const covMidRad = (covMidDeg * Math.PI) / 180;
        const rOuter = rMid + strokeW / 2;

        // Right/bottom-right callout ("Covered")
        const covPx = cx + rOuter * Math.cos(covMidRad);
        const covPy = cy + rOuter * Math.sin(covMidRad);
        const covBendX = Math.max(covPx + 14, cx + 52);
        const covBendY = covPy + 18;
        const covEndY = 198;

        // Left/bottom-left callout ("Not Covered")
        const redDeg = 132;
        const redRad = (redDeg * Math.PI) / 180;
        const redPx = cx + rOuter * Math.cos(redRad);
        const redPy = cy + rOuter * Math.sin(redRad);
        const redBendX = Math.min(redPx - 14, cx - 58);
        const redBendY = redPy + 18;
        const redEndY = 198;

        const fmtPctLabel = (val: number) =>
          val % 1 === 0 ? `${val}%` : `${fmt1(val)}%`;

        return (
          <div className="mt-6">
            <div className="mb-3">
              <h3 className="text-lg font-bold text-[#0B3D17]">
                Enrollee Coverage/Breakdown
              </h3>
              <div className="w-16 h-[3px] bg-[#0B3D17] rounded-full mt-1" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-5 items-stretch">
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
                    <tr className="font-bold bg-[#0B3D17] text-white">
                      <td className="py-2.5 px-3 rounded-bl-[10px]">
                        Grand Total
                      </td>
                      <td className="py-2.5 px-3 text-left">
                        <span className="font-bold tabular-nums text-white">
                          {calc.ins_tot === null ? "—" : fmt(calc.ins_tot)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 rounded-br-[10px]" />
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="border-[1.5px] border-[#D7DFD9] rounded-2xl bg-white/85 backdrop-blur-md p-5 flex flex-col items-center justify-center text-center shadow-xs">
                <svg
                  viewBox="0 0 300 240"
                  role="img"
                  aria-label={
                    hasCov
                      ? `${fmtPctLabel(covPct)} covered, ${fmtPctLabel(notCovPct)} not covered`
                      : "Health insurance coverage breakdown chart"
                  }
                  className="w-full max-w-[300px] h-auto"
                >
                  {hasCov ? (
                    <>
                      {/* Not Covered base ring */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={rMid}
                        fill="none"
                        stroke="#8E2C2D"
                        strokeWidth={strokeW}
                      />
                      {/* Covered slice starting from 3 o'clock clockwise */}
                      {covLen > 0 && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={rMid}
                          fill="none"
                          stroke="#1B3B2B"
                          strokeWidth={strokeW}
                          strokeDasharray={`${covLen} ${circ}`}
                        />
                      )}

                      {/* Not Covered bent callout */}
                      <polyline
                        points={`${redPx.toFixed(1)},${redPy.toFixed(1)} ${redBendX.toFixed(1)},${redBendY.toFixed(1)} ${redBendX.toFixed(1)},${redEndY}`}
                        fill="none"
                        stroke="#8E2C2D"
                        strokeWidth="1.4"
                      />
                      <text
                        x={redBendX}
                        y={216}
                        textAnchor="middle"
                        fill="#8E2C2D"
                        fontSize="16"
                        fontWeight="800"
                      >
                        {fmtPctLabel(notCovPct)}
                      </text>
                      <text
                        x={redBendX}
                        y={232}
                        textAnchor="middle"
                        fill="#8E2C2D"
                        fontSize="12"
                        fontWeight="600"
                      >
                        Not Covered
                      </text>

                      {/* Covered bent callout */}
                      <polyline
                        points={`${covPx.toFixed(1)},${covPy.toFixed(1)} ${covBendX.toFixed(1)},${covBendY.toFixed(1)} ${covBendX.toFixed(1)},${covEndY}`}
                        fill="none"
                        stroke="#1B3B2B"
                        strokeWidth="1.4"
                      />
                      <text
                        x={covBendX}
                        y={216}
                        textAnchor="middle"
                        fill="#1C2421"
                        fontSize="16"
                        fontWeight="800"
                      >
                        {fmtPctLabel(covPct)}
                      </text>
                      <text
                        x={covBendX}
                        y={232}
                        textAnchor="middle"
                        fill="#1C2421"
                        fontSize="12"
                        fontWeight="600"
                      >
                        Covered
                      </text>
                    </>
                  ) : (
                    <>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={rMid}
                        fill="none"
                        stroke="#E2EAE3"
                        strokeWidth={strokeW}
                      />
                      <text
                        x={cx}
                        y={cy + 6}
                        textAnchor="middle"
                        fill="#55615B"
                        fontSize="22"
                        fontWeight="700"
                      >
                        —
                      </text>
                    </>
                  )}
                </svg>
              </div>
            </div>
          </div>
        );
      })()}
    </PageFrame>
  );
}
