"use client";

import React from "react";
import { SHP_PARTNERS } from "../../data/shpData";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import { CommentButton, PageFrame, ShpInput } from "../ShpFieldHelpers";
import { RecNote, ThHeader } from "./ShpTableShared";

export default function Page19PartnersMapping({
  preview = false,
}: {
  preview?: boolean;
}) {
  const {
    portalState,
    canEditSection,
    addPartnerRow,
    removePartnerRow,
  } = useOfficialPortal();
  const ed = canEditSection("inn") && !preview;

  return (
    <PageFrame
      pid="p19"
      preview={preview}
      guide="Partners from the last edition are pre-filled. Mark each as active or not active, and add new partners from the NGF list (or type a new name) with their intervention area and the LGAs covered."
    >
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-[15px]">
          <thead>
            <tr>
              <ThHeader text="S/N" />
              <ThHeader text="Implementing partner" src="ngf" />
              <ThHeader text="Intervention area" src="ngf" />
              <ThHeader text="Coverage (no. of LGAs)" src="state" />
              <ThHeader text="Status" src="state" />
              <ThHeader text="Year started" src="state" />
              <th className="bg-[#0B3D17] rounded-tr-[10px]" />
            </tr>
          </thead>
          <tbody>
            {portalState.rows.pr.map((r, i) => {
              const b = `pr_${r.k}_`;
              const nameVal = String(portalState.values[b + "name"] || "");
              const areaVal = String(portalState.values[b + "area"] || "");
              const isNewPartner =
                !r.ngf && nameVal && !SHP_PARTNERS.includes(nameVal);
              return (
                <tr key={r.k}>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-[#55615B] font-bold w-11">
                    {String(i + 1).padStart(2, "0")}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] min-w-[200px]">
                    {r.ngf ? (
                      <span className="font-semibold text-[#1C2421]">
                        {nameVal}
                      </span>
                    ) : (
                      <ShpInput id={b + "name"} preview={preview} />
                    )}
                    {isNewPartner && (
                      <span className="inline-block text-[11px] font-bold rounded-full px-2 py-0.5 bg-[#FFF3D1] text-[#7a5a06] ml-1.5">
                        New partner
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] min-w-[220px]">
                    {r.ngf ? (
                      <span className="font-semibold text-[#1C2421]">
                        {areaVal}
                      </span>
                    ) : (
                      <div className="space-y-1.5">
                        <ShpInput id={b + "area"} preview={preview} />
                        {areaVal === "Other, specify" && (
                          <ShpInput id={b + "other"} preview={preview} />
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <ShpInput id={b + "lgas"} preview={preview} />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <ShpInput id={b + "stat"} preview={preview} />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <ShpInput id={b + "year"} preview={preview} />
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <div className="flex items-center gap-1.5">
                      <CommentButton
                        target={`f:${b}name`}
                        label={`Partner row ${i + 1}`}
                        preview={preview}
                      />
                      {ed && !r.ngf && (
                        <button
                          type="button"
                          onClick={() => removePartnerRow(r.k)}
                          className="text-xs font-semibold text-[#C62828] underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {ed && (
        <button
          type="button"
          onClick={addPartnerRow}
          className="mt-4 rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC] cursor-pointer"
        >
          Add a partner row
        </button>
      )}

      {!preview && (
        <RecNote>
          LGAs are picked from the state&apos;s own list rather than typed as a
          number, so the count is always right and maps can be drawn later.
        </RecNote>
      )}
    </PageFrame>
  );
}
