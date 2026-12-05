"use client";

import React, { useState } from "react";
import {
  SPECIAL_PAGE_TITLES,
  useOfficialPortal,
} from "../context/OfficialPortalContext";

export default function OfficialSidebar() {
  const {
    user,
    visibleSections,
    activePage,
    goToPage,
    portalState,
    overallProgress,
    sectionProgress,
    openCommentsCount,
    mobileMenuOpen,
  } = useOfficialPortal();

  const [showAllOnMobile, setShowAllOnMobile] = useState(false);

  if (!user) return null;

  const role = user.portalView || user.role;

  const topSpecialMap: Record<string, string[]> = {
    dhprs: [],
    mda: [],
    hch: ["review"],
    ngf: ["dash", "cta", "users"],
    "h-admin": ["health-admin", "users", "dash"],
    "s-admin": ["admin", "users", "dash", "cta"],
  };

  const topSpecial = topSpecialMap[role] ?? [];
  const tailSpecial =
    role === "dhprs"
      ? { id: "submit", label: "Preview and submit" }
      : role === "mda"
        ? null
        : { id: "preview", label: "Preview the profile" };

  return (
    <nav
      aria-label="Sections"
      className={`${
        mobileMenuOpen ? "block" : "hidden lg:block"
      } bg-[#0B3D17] text-[#E7F0E9] px-3.5 pt-[18px] pb-20 lg:sticky lg:top-[64px] lg:h-[calc(100vh-64px)] overflow-y-auto`}
    >
      <div className="rounded-xl bg-white/[0.06] px-3.5 py-3 mb-3.5">
        <div className="flex items-baseline justify-between text-sm">
          <span>{role === "mda" ? "Your sections" : "Form completion"}</span>
          <b className="text-[26px] font-bold text-[#F6DE9C] leading-none tabular-nums">
            {overallProgress}%
          </b>
        </div>
        <span className="block h-2.5 rounded-md bg-white/15 overflow-hidden my-2">
          <i
            className="block h-full bg-[#F6DE9C] rounded-md transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          />
        </span>
        <small className="hidden lg:block text-xs text-[#B9CCBE]">
          {user.roleLabel} · {user.state}
        </small>
      </div>

      <button
        type="button"
        onClick={() => setShowAllOnMobile((prev) => !prev)}
        className="lg:hidden block w-full text-center border border-white/25 rounded-lg text-[#CFE0D4] py-1.5 px-2.5 text-sm font-semibold mb-2 cursor-pointer"
      >
        {showAllOnMobile ? "Show current section only" : "Show all sections"}
      </button>

      {topSpecial.map((specialId) => {
        const active = activePage === specialId;
        return (
          <button
            key={specialId}
            type="button"
            onClick={() => goToPage(specialId)}
            className={`block w-full text-left rounded-lg px-2.5 py-2 text-sm font-bold my-1 transition cursor-pointer ${
              active
                ? "bg-[#F6DE9C] text-[#0B3D17]"
                : "bg-white/[0.06] text-white hover:bg-white/10"
            }`}
          >
            {SPECIAL_PAGE_TITLES[specialId] ?? specialId}
          </button>
        );
      })}

      <div className="mt-1">
        {visibleSections.map((sec) => {
          const isOpen = sec.pages.some((p) => p.id === activePage);
          const hiddenOnMobile = !showAllOnMobile && !isOpen;
          const pr = sectionProgress(sec.id);
          const appr = portalState.approvals[sec.id];
          const mdaReturned = portalState.mdaDone[sec.id];

          return (
            <div
              key={sec.id}
              className={`${
                hiddenOnMobile ? "hidden lg:block" : "block"
              } border-t border-white/10 py-2`}
            >
              <button
                type="button"
                onClick={() => goToPage(sec.pages[0]?.id || "p1")}
                className="flex items-center gap-2.5 w-full text-left py-1.5 px-1 min-h-[40px] font-bold text-white hover:bg-white/[0.04] rounded-md cursor-pointer"
              >
                <span className="flex-none w-[26px] h-[26px] rounded-full bg-[#017F01] grid place-items-center text-[13px] font-bold">
                  {sec.n}
                </span>
                <span className="flex-1 text-[15px] leading-snug">
                  {sec.name}
                </span>
                <span className="text-[13px] text-[#F6DE9C] tabular-nums">
                  {pr}%
                </span>
              </button>

              {appr?.st ? (
                <span
                  className={`inline-block text-[11px] font-bold rounded-full px-2 py-0.5 ml-9 mb-1 ${
                    appr.st === "approved"
                      ? "bg-[#E4F3E5] text-[#155D27]"
                      : "bg-[#FBE6E3] text-[#C62828]"
                  }`}
                >
                  {appr.st === "approved" ? "Approved" : "Returned"}
                </span>
              ) : mdaReturned ? (
                <span className="inline-block text-[11px] font-bold rounded-full px-2 py-0.5 ml-9 mb-1 bg-[#E4F3E5] text-[#155D27]">
                  {portalState.status === "mda_review"
                    ? "MDA Approved"
                    : "With DHPRS"}
                </span>
              ) : null}

              <span className="block w-full h-1 bg-white/15 rounded overflow-hidden mt-1">
                <i
                  className="block h-full bg-[#F6DE9C] transition-all duration-300"
                  style={{ width: `${pr}%` }}
                />
              </span>

              {isOpen && (
                <div className="pl-9 pt-1.5 space-y-0.5">
                  {sec.pages.map((p) => {
                    const isCurrent = activePage === p.id;
                    const isSaved = Boolean(portalState.saved[p.id]);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => goToPage(p.id)}
                        className={`block w-full text-left px-2.5 py-1.5 rounded-lg text-[14px] min-h-[36px] transition cursor-pointer ${
                          isCurrent
                            ? "bg-white text-[#0B3D17] font-bold"
                            : "text-[#CFE0D4] hover:bg-white/[0.07]"
                        }`}
                      >
                        {p.title}
                        {p.chip ? ` ${p.chip}` : ""}
                        {isSaved && (
                          <small
                            className={`text-[11px] ml-1.5 ${
                              isCurrent ? "text-[#017F01]" : "text-[#F6DE9C]"
                            }`}
                          >
                            Saved
                          </small>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {tailSpecial && (
        <button
          type="button"
          onClick={() => goToPage(tailSpecial.id)}
          className={`block w-full text-left rounded-lg px-2.5 py-2 text-sm font-bold mt-2 transition cursor-pointer ${
            activePage === tailSpecial.id
              ? "bg-[#F6DE9C] text-[#0B3D17]"
              : "bg-white/[0.06] text-white hover:bg-white/10"
          }`}
        >
          {tailSpecial.label}
        </button>
      )}

      <button
        type="button"
        onClick={() => goToPage("comments")}
        className={`flex items-center justify-between w-full text-left rounded-lg px-2.5 py-2 text-sm font-bold mt-2 transition cursor-pointer ${
          activePage === "comments"
            ? "bg-[#F6DE9C] text-[#0B3D17]"
            : "bg-white/[0.06] text-white hover:bg-white/10"
        }`}
      >
        <span>Comments</span>
        {openCommentsCount > 0 && (
          <span className="rounded-full bg-[#C62828] text-white px-2 py-0.5 text-[11px] font-bold">
            {openCommentsCount}
          </span>
        )}
      </button>
    </nav>
  );
}
