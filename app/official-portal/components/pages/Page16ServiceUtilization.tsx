"use client";

import React from "react";
import { SHP_COVERAGE } from "../../data/shpData";
import { fmt, isNum } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CommentButton,
  FieldLabel,
  PageFrame,
  ShpInput,
} from "../ShpFieldHelpers";

export default function Page16ServiceUtilization({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { portalState, previousBaseline } = useOfficialPortal();
  const groups = Array.from(new Set(SHP_COVERAGE.map((c) => c.group)));

  return (
    <PageFrame
      pid="p16"
      preview={preview}
      guide="NGF has pre-filled these indicators from the 2025 dataset. Green meets the target, red does not. Comment on any indicator where your records differ."
    >
      {groups.map((g) => (
        <div key={g} className="mb-5">
          <h3 className="text-lg font-bold text-[#0B3D17] mb-2.5">{g}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {SHP_COVERAGE.filter((c) => c.group === g).map((c) => {
              const id = `cov_${c.id}`;
              const raw = portalState.values[id];
              const v = isNum(raw) ? raw : null;
              const ok =
                c.op && c.t !== undefined && v !== null
                  ? c.op === ">"
                    ? v > c.t
                    : v < c.t
                  : null;
              return (
                <div
                  key={id}
                  className={`relative border-[1.5px] border-[#D7DFD9] rounded-xl pt-7 px-3 pb-3 flex flex-col gap-1 items-center text-center ${
                    ok === null
                      ? ""
                      : ok
                        ? "border-b-[5px] border-b-[#1E6B1E]"
                        : "border-b-[5px] border-b-[#D62828]"
                  }`}
                >
                  <span className="absolute top-1 right-1">
                    <CommentButton
                      target={`f:${id}`}
                      label={c.label}
                      preview={preview}
                    />
                  </span>
                  <FieldLabel id={id} text={c.label} />
                  <b
                    className={`text-[30px] font-bold tabular-nums ${
                      v === null
                        ? "text-[#55615B] text-base font-medium"
                        : ok === null
                          ? "text-[#0B3D17]"
                          : ok
                            ? "text-[#1E6B1E]"
                            : "text-[#D62828]"
                    }`}
                  >
                    {v === null
                      ? "Not reported"
                      : c.unit === "%"
                        ? `${v}%`
                        : fmt(v)}
                  </b>
                  {c.op && (
                    <span className="text-[13px] text-[#55615B]">
                      Target: {c.op}
                      {c.t}%
                    </span>
                  )}
                  <span
                    className={`inline-block text-[11px] font-bold rounded-full px-2 py-0.5 mt-1 ${
                      c.src === "Survey"
                        ? "bg-[#F7E3EC] text-[#C2185B]"
                        : "bg-[#EEF6EC] text-[#017F01]"
                    }`}
                  >
                    {previousBaseline?.coverageMeta?.[id]?.source
                      ? `NGF pre-filled: ${previousBaseline.coverageMeta[id].source}${
                          previousBaseline.coverageMeta[id].calendarYear
                            ? ` (${previousBaseline.coverageMeta[id].calendarYear})`
                            : ""
                        }`
                      : c.src === "Survey"
                        ? "Survey indicator"
                        : "NGF pre-filled: DHIS2"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <ShpInput id="rev_p16" preview={preview} />
    </PageFrame>
  );
}
