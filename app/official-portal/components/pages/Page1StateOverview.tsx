"use client";

import React, { useId } from "react";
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
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const innerClipId = `gender-inner-clip-${uid}`;
  const leftHalfClipId = `gender-left-clip-${uid}`;
  const rightHalfClipId = `gender-right-clip-${uid}`;
  const circleDash = (2 * Math.PI * 45 * 0.506).toFixed(1);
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
              className="w-[116px] h-[116px] flex-none"
            >
              <defs>
                <clipPath id={innerClipId}>
                  <circle cx="60" cy="60" r="35" />
                </clipPath>
                <clipPath id={leftHalfClipId}>
                  <rect x="0" y="0" width="60" height="120" />
                </clipPath>
                <clipPath id={rightHalfClipId}>
                  <rect x="60" y="0" width="60" height="120" />
                </clipPath>
              </defs>

              {/* Outer Donut Ring: Gold (Female 49.4%, left) + Emerald (Male 50.6%, right) */}
              <circle
                cx="60"
                cy="60"
                r="45"
                fill="none"
                stroke="#B8860B"
                strokeWidth="18"
              />
              <circle
                cx="60"
                cy="60"
                r="45"
                fill="none"
                stroke="#017F01"
                strokeWidth="18"
                strokeDasharray={`${circleDash} 400`}
                transform="rotate(-90 60 60)"
              />

              {/* Inner Center Emblem: Split Female Head (left) / Male Head (right) */}
              <g clipPath={`url(#${innerClipId})`}>
                <circle cx="60" cy="60" r="35" fill="rgba(255, 255, 255, 0.92)" />

                {/* LEFT HALF: FEMALE (Gold #B8860B) */}
                <g clipPath={`url(#${leftHalfClipId})`}>
                  {/* Flowing hair behind cheek & neck */}
                  <path
                    d="M 60 33.5 C 45.5 33.5, 38 42, 38 55.5 C 38 65.5, 35.5 73.5, 41.5 76.5 L 51.5 75 L 53.5 64 L 60 64 Z"
                    fill="#8C6203"
                  />
                  {/* Face + neck base */}
                  <rect x="54.2" y="64" width="5.8" height="11" fill="#FBE8C8" />
                  <path
                    d="M 60 39.5 C 52 39.5, 47.2 45, 47.2 53 C 47.2 60.5, 52.2 66.5, 60 66.8 Z"
                    fill="#FBE8C8"
                  />
                  <path
                    d="M 60 39.5 C 52 39.5, 47.2 45, 47.2 53 C 47.2 60.5, 52.2 66.5, 60 66.8"
                    fill="none"
                    stroke="#8C6203"
                    strokeWidth="1.25"
                  />
                  {/* Scooped female top / shoulder */}
                  <path
                    d="M 60 74.5 C 55.5 74.5, 52.8 72, 51.8 69.5 C 42 71.2, 34 78.5, 31 95 L 60 95 Z"
                    fill="#B8860B"
                  />
                  {/* Parted bang sweeping over left forehead */}
                  <path
                    d="M 60 33.5 C 47 33.5, 42.2 41.5, 43.2 52 C 44.5 49.2, 46.8 47, 49.5 45 C 53 42.8, 56.8 41.2, 60 40 Z"
                    fill="#B8860B"
                  />
                  {/* Feminine arched brow, lash, eye, and lip */}
                  <path
                    d="M 50.8 50.5 Q 54.2 48.6 57.6 50"
                    fill="none"
                    stroke="#6B4A00"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <ellipse cx="54.3" cy="53.6" rx="1.5" ry="1.3" fill="#4A3200" />
                  <path
                    d="M 51.8 52.6 L 53.6 53.5"
                    stroke="#4A3200"
                    strokeWidth="1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 56.2 61 Q 58.1 62.6 60 62"
                    fill="none"
                    stroke="#B8860B"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </g>

                {/* RIGHT HALF: MALE (Emerald #017F01) */}
                <g clipPath={`url(#${rightHalfClipId})`}>
                  {/* Right ear */}
                  <ellipse
                    cx="72.4"
                    cy="54"
                    rx="2.3"
                    ry="3.6"
                    fill="#E8F3EA"
                    stroke="#084E17"
                    strokeWidth="1.2"
                  />
                  {/* Neck + Face base */}
                  <rect x="60" y="64" width="5.8" height="11" fill="#E8F3EA" />
                  <path
                    d="M 60 39.5 C 68.2 39.5, 72.5 44.8, 72.5 52.5 C 72.5 59.5, 68 66.2, 60 66.8 Z"
                    fill="#E8F3EA"
                  />
                  <path
                    d="M 60 39.5 C 68.2 39.5, 72.5 44.8, 72.5 52.5 C 72.5 59.5, 68 66.2, 60 66.8"
                    fill="none"
                    stroke="#084E17"
                    strokeWidth="1.25"
                  />
                  {/* Short cropped male hair & sideburn */}
                  <path
                    d="M 60 34 C 68.5 34, 74.2 39.2, 73.8 47.5 C 73.4 50, 72.4 51.6, 71.5 51.6 C 71 47, 68.2 43, 60 42.5 Z"
                    fill="#084E17"
                  />
                  {/* Suit jacket, white shirt collar & half-tie */}
                  <path
                    d="M 60 73 L 66.2 68.8 C 77.5 70.8, 86 78.5, 89 95 L 60 95 Z"
                    fill="#017F01"
                  />
                  <polygon points="60,74 66.2,69 64,67 60,70.5" fill="#FFFFFF" />
                  <polygon points="60,71.2 62.2,74.2 61.4,91 60,91" fill="#084E17" />
                  {/* Masculine brow, eye, and mouth */}
                  <path
                    d="M 62.4 49.8 L 68.6 50.2"
                    fill="none"
                    stroke="#084E17"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                  />
                  <ellipse cx="65.7" cy="53.6" rx="1.5" ry="1.3" fill="#063310" />
                  <path
                    d="M 60 62 Q 62 62.6 64 61"
                    fill="none"
                    stroke="#084E17"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                  />
                </g>

                {/* Crisp center divider */}
                <line
                  x1="60"
                  y1="30"
                  x2="60"
                  y2="92"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />
              </g>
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
