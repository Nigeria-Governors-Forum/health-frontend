"use client";

import React from "react";
import {
  FiCalendar,
  FiMap,
  FiMapPin,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import { fmt, isNum } from "../../data/shpEngine";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import {
  CalcOutput,
  CommentButton,
  FieldLabel,
  PageFrame,
  ShpInput,
  StatTile,
} from "../ShpFieldHelpers";

export default function Page1StateOverview({
  preview = false,
}: {
  preview?: boolean;
}) {
  const {
    calc,
    portalState,
    previousBaseline,
    locked,
    applyPreviousPopulationBaseline,
  } = useOfficialPortal();
  const circleDash = (2 * Math.PI * 44 * 0.506).toFixed(1);
  const prevTpop = previousBaseline?.tpop;
  const curTpop = portalState.values["tpop"];
  const tpopBelowBaseline =
    isNum(prevTpop) && isNum(curTpop) && curTpop < prevTpop;

  return (
    <PageFrame
      pid="p1"
      preview={preview}
      guide="NGF has pre-filled the fixed values. Enter the total population; the sex breakdown and population groups are calculated for you. Comment on any pre-filled figure you disagree with."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1fr_1.1fr_1fr] gap-4">
        <div className="flex flex-col gap-3">
          <StatTile id="yr" icon={<FiCalendar size={19} />} preview={preview} />
          <StatTile id="land" icon={<FiMap size={19} />} preview={preview} />
          <StatTile id="nlga" icon={<FiMapPin size={19} />} preview={preview} />
          <StatTile id="nward" icon={<FiMapPin size={19} />} preview={preview} />
        </div>

        <div className="flex flex-col gap-3 md:col-span-2 xl:col-span-1">
          <StatTile
            id="tpop"
            icon={<FiUsers size={19} />}
            preview={preview}
            extra={
              isNum(prevTpop) && previousBaseline ? (
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                  <span
                    className={
                      tpopBelowBaseline
                        ? "text-[#C62828] font-bold"
                        : "text-[#55615B]"
                    }
                  >
                    {tpopBelowBaseline
                      ? `Cannot be less than ${previousBaseline.year} (${fmt(prevTpop)})`
                      : `${previousBaseline.year} baseline: ${fmt(prevTpop)}`}
                  </span>
                  {tpopBelowBaseline && !preview && !locked && (
                    <button
                      type="button"
                      onClick={applyPreviousPopulationBaseline}
                      className="text-[#017F01] font-bold underline underline-offset-2 cursor-pointer"
                    >
                      Use {previousBaseline.year} value
                    </button>
                  )}
                </div>
              ) : undefined
            }
          />
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-3.5 rounded-2xl border border-[#CBE0CC] bg-gradient-to-br from-[#F3F8F2]/90 to-[#E8F3E7]/85 backdrop-blur-md shadow-xs">
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="w-[104px] h-[104px] flex-none"
            >
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="#B8860B"
                strokeWidth="22"
              />
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="#017F01"
                strokeWidth="22"
                strokeDasharray={`${circleDash} 400`}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="flex flex-col gap-2 text-[15px] min-w-0 flex-1">
              <span className="flex items-center flex-wrap gap-1">
                <i className="inline-block w-3 h-3 rounded-xs bg-[#017F01] mr-1" />
                <FieldLabel id="male" text="Male, 50.6%" />{" "}
                <CalcOutput text={fmt(calc.male)} />
                <CommentButton
                  target="f:male"
                  label="Male population"
                  preview={preview}
                />
              </span>
              <span className="flex items-center flex-wrap gap-1">
                <i className="inline-block w-3 h-3 rounded-xs bg-[#B8860B] mr-1" />
                <FieldLabel id="female" text="Female, 49.4%" />{" "}
                <CalcOutput text={fmt(calc.female)} />
                <CommentButton
                  target="f:female"
                  label="Female population"
                  preview={preview}
                />
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <StatTile id="wcba" icon={<FiUser size={19} />} preview={preview} />
          <StatTile id="preg" icon={<FiUser size={19} />} preview={preview} />
          <StatTile id="u1" icon={<FiUser size={19} />} preview={preview} />
          <StatTile id="u5" icon={<FiUser size={19} />} preview={preview} />
        </div>
      </div>
      <ShpInput id="rev_p1" preview={preview} />
    </PageFrame>
  );
}
