"use client";

import React from "react";
import { SHP_FIN } from "../../data/shpData";
import { isNum, naira, pct0 } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CommentButton,
  PageFrame,
  ShpInput,
} from "../ShpFieldHelpers";

export default function Page9SpendingProgrammes({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { portalState } = useOfficialPortal();
  const numv = (id: string): number | null =>
    isNum(portalState.values[id]) ? (portalState.values[id] as number) : null;
  const v0 = (id: string) => numv(id) || 0;

  const renderDonut = (
    a: number,
    b: number,
    la: string,
    lb: string,
    centre: string,
  ) => {
    const t = a + b;
    const f = t ? a / t : 0;
    const c = 2 * Math.PI * 46;
    return (
      <div className="flex items-center gap-4 flex-wrap">
        <svg
          viewBox="0 0 120 120"
          role="img"
          aria-label={`${la} ${pct0(f * 100)}`}
          className="w-[140px] h-[140px] flex-none"
        >
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="#F6DE9C"
            strokeWidth="16"
          />
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="#017F01"
            strokeWidth="16"
            strokeDasharray={`${(2 * Math.PI * 48 * f).toFixed(1)} ${(2 * Math.PI * 48).toFixed(1)}`}
            transform="rotate(-90 60 60)"
          />
          <text
            x="60"
            y="64"
            textAnchor="middle"
            className="text-[10px] font-bold fill-[#0B3D17]"
          >
            {centre}
          </text>
        </svg>
        <ul className="space-y-2 text-[15px]">
          <li>
            <i className="inline-block w-3 h-3 rounded-xs bg-[#017F01] mr-1.5" />
            {la}{" "}
            <b>
              {naira(a)} ({pct0(f * 100)})
            </b>
          </li>
          <li>
            <i className="inline-block w-3 h-3 rounded-xs bg-[#F6DE9C] mr-1.5" />
            {lb}{" "}
            <b>
              {naira(b)} ({pct0((1 - f) * 100)})
            </b>
          </li>
        </ul>
      </div>
    );
  };

  const progs = SHP_FIN.programmes.map((p, i) => ({
    name: p[0],
    b: numv(`pg${i}_b`),
    a: numv(`pg${i}_a`),
    idx: i,
  }));
  const maxVal = Math.max(
    ...progs.map((p) => Math.max(p.b || 0, p.a || 0)),
    1,
  );
  const bsum = progs.reduce((acc, p) => acc + (p.b || 0), 0);

  return (
    <PageFrame
      pid="p9"
      preview={preview}
      guide="Review how the health budget is shared between levels of care and programmes. All figures are pre-filled by NGF; comment where they differ."
    >
      <p className="text-[13px] text-[#7a5a06] bg-[#FFF3D1] inline-block px-3 py-1 rounded-full mb-3.5">
        Sample figures: {SHP_FIN.source}.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="ngf-glass-card rounded-2xl p-5 transition-all duration-200 hover:shadow-md">
          <h4 className="font-bold text-[#0B3D17] mb-3">
            Health share of total state spending
          </h4>
          {renderDonut(
            v0("fin_hp"),
            Math.max(0, v0("fin_sp") - v0("fin_hp")),
            "Health",
            "Other sectors",
            naira(v0("fin_sp")),
          )}
        </div>
        <div className="ngf-glass-card rounded-2xl p-5 transition-all duration-200 hover:shadow-md">
          <h4 className="font-bold text-[#0B3D17] mb-3 flex items-center gap-2">
            Health budget by level of care
            <CommentButton
              target="f:fin_phc"
              label="Level of care"
              preview={preview}
            />
          </h4>
          {renderDonut(
            v0("fin_phc"),
            v0("fin_shc"),
            "PHC budget",
            "SHC and THC budget",
            naira(v0("fin_hb")),
          )}
        </div>
      </div>

      <h3 className="text-lg font-bold text-[#0B3D17] mt-6 mb-3 flex flex-wrap items-center gap-3">
        <span>Programme classification (₦ Bn)</span>
        <span className="text-sm font-normal text-[#55615B] flex items-center gap-3">
          <span>
            <i className="inline-block w-3 h-3 rounded-xs bg-[#017F01] mr-1" />
            Budget
          </span>
          <span>
            <i className="inline-block w-3 h-3 rounded-xs bg-[#F6DE9C] mr-1" />
            Actual
          </span>
        </span>
      </h3>

      <div className="space-y-1.5">
        {progs.map((p) => {
          const execPct =
            isNum(p.b) && p.b > 0 && isNum(p.a)
              ? Math.round((p.a / p.b) * 100)
              : null;
          return (
            <div
              key={p.name}
              className="group relative grid grid-cols-1 sm:grid-cols-[190px_minmax(100px,1fr)_auto_34px] items-center gap-2 text-sm rounded-lg px-2.5 py-1.5 -mx-2.5 transition-colors hover:bg-[#F3F8F2] hover:ring-1 hover:ring-[#CBE1C9]"
            >
              <span className="transition-colors group-hover:text-[#0B3D17] group-hover:font-semibold">
                {p.name}
              </span>
              <span className="grid gap-1">
                <i
                  className="block h-2.5 rounded-r bg-[#017F01] min-w-[2px] transition-opacity group-hover:opacity-90"
                  style={{ width: `${((p.b || 0) / maxVal) * 100}%` }}
                />
                <i
                  className="block h-2.5 rounded-r bg-[#F6DE9C] min-w-[2px] transition-opacity group-hover:opacity-90"
                  style={{ width: `${((p.a || 0) / maxVal) * 100}%` }}
                />
              </span>
              <span className="text-left sm:text-right tabular-nums text-[#55615B] whitespace-nowrap transition-colors group-hover:text-[#0B3D17] group-hover:font-semibold">
                {p.b === null
                  ? "Not reported"
                  : `${naira(p.b)} / ${naira(p.a)}`}
              </span>
              <CommentButton
                target={`f:pg${p.idx}_b`}
                label={p.name}
                preview={preview}
              />
              <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 hidden sm:block absolute left-[200px] -top-8 z-20 rounded-md bg-[#0B3D17] px-2.5 py-1 text-xs font-medium text-white shadow-lg whitespace-nowrap">
                {p.b === null
                  ? `${p.name}: Not reported`
                  : `${p.name} — Budget: ${naira(p.b)} · Actual: ${naira(p.a)}${execPct !== null ? ` (${execPct}% execution)` : ""}`}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-sm text-[#55615B] mt-3">
        Programme budgets add up to {naira(Math.round(bsum * 10) / 10)} against
        a total health budget of {naira(v0("fin_hb"))}: a gap of ₦
        {(Math.round((v0("fin_hb") - bsum) * 10) / 10).toLocaleString("en-GB")}{" "}
        Bn for NGF to check.
      </p>

      <ShpInput id="rev_p9" preview={preview} />
    </PageFrame>
  );
}
