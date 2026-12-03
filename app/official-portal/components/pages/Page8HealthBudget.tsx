"use client";

import React from "react";
import { SHP_FIN } from "../../data/shpData";
import { isNum, naira, pct0 } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CommentButton,
  FieldLabel,
  PageFrame,
  ShpInput,
} from "../ShpFieldHelpers";

export default function Page8HealthBudget({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { portalState } = useOfficialPortal();
  const numv = (id: string): number | null =>
    isNum(portalState.values[id]) ? (portalState.values[id] as number) : null;

  const share = (a: number | null, b: number | null) =>
    isNum(a) && isNum(b) && b ? (a / b) * 100 : null;
  const hs = share(numv("fin_hb"), numv("fin_sb"));
  const sp = share(numv("fin_sp"), numv("fin_sb"));
  const hp = share(numv("fin_hp"), numv("fin_hb"));

  const badge = (p: number | null, th: number) => {
    const ok = isNum(p) && p >= th;
    return (
      <span
        className={`rounded-full w-[50px] h-[50px] grid place-items-center font-bold text-[15px] border-2 ${ok
          ? "text-[#155D27] border-[#7cbf7c] bg-[#E4F3E5]"
          : "text-[#C62828] border-[#e79a95] bg-[#FBE6E3]"
          }`}
      >
        {pct0(p)}
      </span>
    );
  };

  const renderFinCard = (
    title: string,
    id: string,
    cap: string,
    rcu: string,
    badgeNode?: React.ReactNode,
    note?: string,
  ) => (
    <div className="ngf-glass-card rounded-2xl p-5 flex flex-col h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(11,61,23,0.16)]">
      <div className="flex items-center gap-2 font-bold min-h-[50px]">
        <span className="flex-1">
          <FieldLabel id={id} text={title} />
        </span>
        {badgeNode}
        <CommentButton target={`f:${id}`} label={title} preview={preview} />
      </div>
      <div className="text-[24px] sm:text-[26px] font-extrabold text-[#0B3D17] my-1 whitespace-nowrap tracking-tight">
        {naira(numv(id))}
      </div>
      <p className="text-[13px] text-[#55615B] mb-3 min-h-[20px]">
        {note || ""}
      </p>
      <div className="bg-[#F3F8F2]/85 backdrop-blur-xs border border-[#DCE8DC] rounded-xl px-3.5 py-1 text-[15px] mt-auto">
        <div className="flex justify-between py-2 border-b border-[#D7DFD9]">
          <span>Capital</span>
          <b>
            {naira(numv(cap))} ({pct0(share(numv(cap), numv(id)))})
          </b>
        </div>
        <div className="flex justify-between py-2">
          <span>Recurrent</span>
          <b>
            {naira(numv(rcu))} ({pct0(share(numv(rcu), numv(id)))})
          </b>
        </div>
      </div>
    </div>
  );

  const pcVal = numv("fin_pc");

  return (
    <PageFrame
      pid="p8"
      preview={preview}
      guide="NGF has pre-filled these figures from the state budget and the Budget Implementation Report. Shares and performance rates are calculated. Comment on any figure that differs from your records."
    >
      <p className="text-[13px] text-[#7a5a06] bg-[#FFF3D1] inline-block px-3 py-1 rounded-full mb-3.5">
        Sample figures: {SHP_FIN.source}.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {renderFinCard(
          "Total State Budget",
          "fin_sb",
          "fin_sbc",
          "fin_sbr",
          undefined,
          "Approved total state budget",
        )}
        {renderFinCard(
          "Total Health Budget",
          "fin_hb",
          "fin_hbc",
          "fin_hbr",
          badge(hs, 15),
          "of total budget allocated to health",
        )}
      </div>

      <p className="text-sm text-[#55615B] mt-3 flex items-center gap-3 flex-wrap justify-end">
        <span>
          <i className="inline-block w-3 h-3 rounded-xs bg-[#017F01] mr-1" /> ≥15%
        </span>
        <span>
          <i className="inline-block w-3 h-3 rounded-xs bg-[#C62828] mr-1" />{" "}
          &lt;15% (Abuja Declaration)
        </span>
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-5 items-stretch">
        {renderFinCard(
          "State Budget Performance",
          "fin_sp",
          "fin_spc",
          "fin_spr",
          badge(sp, 67),
          "% of total budget",
        )}
        {renderFinCard(
          "Health Budget Performance",
          "fin_hp",
          "fin_hpc",
          "fin_hpr",
          badge(hp, 67),
          "% of health budget",
        )}
        <div className="rounded-2xl border border-[#CBE0CC] bg-gradient-to-br from-[#F3F8F2]/90 to-[#E7F3E7]/85 backdrop-blur-md p-5 flex flex-col h-full shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center gap-2 font-bold min-h-[50px]">
            <span className="flex-1">
              <FieldLabel id="fin_pc" text="Health Budget per capita" />
            </span>
            <CommentButton
              target="f:fin_pc"
              label="Health budget per capita"
              preview={preview}
            />
          </div>
          <div className="text-[24px] sm:text-[26px] font-bold text-[#0B3D17] my-2 whitespace-nowrap">
            ₦
            {isNum(pcVal)
              ? pcVal.toLocaleString("en-GB", { minimumFractionDigits: 2 })
              : ""}
          </div>
          <p className="text-[13px] text-[#55615B]">
            Annual healthcare spending per person
          </p>
        </div>
      </div>

      <p className="text-sm text-[#55615B] mt-3 flex items-center gap-3 flex-wrap justify-center">
        <span>
          <i className="inline-block w-3 h-3 rounded-xs bg-[#017F01] mr-1" /> ≥67%
        </span>
        <span>
          <i className="inline-block w-3 h-3 rounded-xs bg-[#C62828] mr-1" />{" "}
          &lt;67%
        </span>
      </p>

      <ShpInput id="rev_p8" preview={preview} />
    </PageFrame>
  );
}
