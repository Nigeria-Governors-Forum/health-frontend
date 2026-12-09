"use client";

import React from "react";
import { SHP_OUTCOMES } from "../../data/shpData";
import { fmt, isNum } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CommentButton,
  FieldLabel,
  PageFrame,
  ShpInput,
} from "../ShpFieldHelpers";

export default function Page17HealthOutcomes({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { portalState } = useOfficialPortal();
  return (
    <PageFrame
      pid="p17"
      preview={preview}
      guide="NGF has pre-filled these outcome figures. Comment where your records differ."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {SHP_OUTCOMES.map((c) => {
          const id = `out_${c.id}`;
          const raw = portalState.values[id];
          const val = isNum(raw) ? raw : null;
          return (
            <div
              key={id}
              className="relative border-[1.5px] border-[#D7DFD9] rounded-xl pt-7 px-3 pb-3 flex flex-col gap-1 items-center text-center"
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
                className={`tabular-nums ${
                  val === null
                    ? "text-base font-medium text-[#55615B]"
                    : "text-[28px] font-bold text-[#0B3D17]"
                }`}
              >
                {val === null ? "Not reported" : fmt(val)}
              </b>
              <span
                className={`inline-block text-[11px] font-bold rounded-full px-2 py-0.5 mt-1 ${
                  c.src === "Survey"
                    ? "bg-[#F7E3EC] text-[#C2185B]"
                    : "bg-[#EEF6EC] text-[#017F01]"
                }`}
              >
                {c.src === "Survey" ? "Survey indicator" : "NGF pre-filled"}
              </span>
            </div>
          );
        })}
      </div>
      <ShpInput id="rev_p17" preview={preview} />
    </PageFrame>
  );
}
