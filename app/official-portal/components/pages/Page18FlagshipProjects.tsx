"use client";

import React from "react";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CommentButton,
  FieldLabel,
  PageFrame,
  ShpInput,
  SourceTag,
} from "../ShpFieldHelpers";

export default function Page18FlagshipProjects({
  preview = false,
}: {
  preview?: boolean;
}) {
  const {
    portalState,
    canEditSection,
    addFlagshipRow,
    removeFlagshipRow,
  } = useOfficialPortal();
  const ed = canEditSection("inn") && !preview;

  return (
    <PageFrame
      pid="p18"
      preview={preview}
      guide="Last edition's projects are pre-filled. Edit them, set their status and start year, or add new ones. Description and impact are limited to 300 characters each."
    >
      <div className="space-y-4">
        {portalState.rows.fl.map((r, i) => {
          const b = `fl_${r.k}_`;
          return (
            <div
              key={r.k}
              className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto] gap-3.5 border-[1.5px] border-[#D7DFD9] rounded-[14px] p-4 bg-white"
            >
              <span className="w-[52px] h-[52px] rounded-[10px] bg-[#EEF6EC] text-[#017F01] font-extrabold text-[22px] grid place-items-center">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <FieldLabel id={b + "name"} />
                    <SourceTag src={r.ngf ? "ngf" : "state"} />
                  </div>
                  <ShpInput id={b + "name"} preview={preview} />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <FieldLabel id={b + "desc"} />
                  <ShpInput id={b + "desc"} preview={preview} />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <FieldLabel id={b + "imp"} />
                  <ShpInput id={b + "imp"} preview={preview} />
                </div>
                <div className="flex flex-col gap-1">
                  <FieldLabel id={b + "stat"} />
                  <ShpInput id={b + "stat"} preview={preview} />
                </div>
                <div className="flex flex-col gap-1">
                  <FieldLabel id={b + "year"} />
                  <ShpInput id={b + "year"} preview={preview} />
                </div>
              </div>
              <div className="flex sm:flex-col items-end gap-1.5">
                <CommentButton
                  target={`f:${b}name`}
                  label={`Project ${i + 1}`}
                  preview={preview}
                />
                {ed && !r.ngf && (
                  <button
                    type="button"
                    onClick={() => removeFlagshipRow(r.k)}
                    className="text-sm font-semibold text-[#C62828] underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {ed && (
        <button
          type="button"
          onClick={addFlagshipRow}
          className="mt-4 rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC] cursor-pointer"
        >
          Add a project
        </button>
      )}
    </PageFrame>
  );
}
