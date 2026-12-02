"use client";

import React from "react";
import { SHP_SERVICES } from "../../data/shpData";
import { fmt1, isNum } from "../../data/shpEngine";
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
  const { calc } = useOfficialPortal();
  const groups = Array.from(new Set(SHP_SERVICES.map((s) => s.group)));

  return (
    <PageFrame
      pid="p5"
      preview={preview}
      guide="Enter how many facilities provide each service. The percentage is the number ÷ total facilities × 100."
    >
      {groups.map((g) => (
        <div key={g} className="mb-5">
          <h3 className="text-lg font-bold text-[#0B3D17] mb-2">{g}</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-[15px]">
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
                  return (
                    <tr key={s.id}>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                        <FieldLabel id={`svc_${s.id}`} text={s.label} />
                      </td>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-right">
                        <ShpInput
                          id={`svc_${s.id}`}
                          cls="w-[130px] ml-auto"
                          preview={preview}
                        />
                      </td>
                      <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] text-right tabular-nums">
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
        </div>
      ))}
      {!preview && (
        <RecNote>
          Percentages show one decimal place, and a count above total facilities
          shows a warning.
        </RecNote>
      )}
    </PageFrame>
  );
}
