"use client";

import React, { useEffect, useState } from "react";
import {
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiLogOut,
  FiMessageSquare,
} from "react-icons/fi";
import ConfirmPrompt from "@/app/components/ConfirmPrompt";
import {
  SPECIAL_PAGE_TITLES,
  useOfficialPortal,
} from "../context/OfficialPortalContext";

export interface OfficialSidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function OfficialSidebar({
  collapsed = false,
  onToggleCollapse,
}: OfficialSidebarProps) {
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
    signOut,
  } = useOfficialPortal();

  const [showAllOnMobile, setShowAllOnMobile] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Track which sections are expanded independently so any item can be opened/closed
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {};
    for (const sec of visibleSections) {
      if (sec.pages.some((p) => p.id === activePage)) {
        initial[sec.id] = true;
      }
    }
    return initial;
  });

  // Automatically expand the section owning activePage when navigating between pages
  useEffect(() => {
    const owningSection = visibleSections.find((sec) =>
      sec.pages.some((p) => p.id === activePage),
    );
    if (!owningSection) return;
    setExpandedSections((prev) =>
      prev[owningSection.id] ? prev : { ...prev, [owningSection.id]: true },
    );
  }, [activePage, visibleSections]);

  if (!user) return null;

  const role = user.portalView || user.role;

  const toggleSection = (secId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [secId]: !prev[secId],
    }));
  };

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
    <aside
      aria-label="Sections navigation wrapper"
      className={`${
        mobileMenuOpen ? "block" : "hidden lg:block"
      } relative lg:sticky lg:top-[64px] lg:h-[calc(100vh-64px)] shrink-0 transition-all duration-300 ease-in-out ${
        collapsed ? "w-full lg:w-[82px]" : "w-full lg:w-[300px]"
      }`}
    >
      {/* Desktop collapse / expand handle */}
      {onToggleCollapse && (
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:flex items-center justify-center absolute top-4 -right-3.5 z-30 w-7 h-7 rounded-full bg-gradient-to-br from-[#017F01] to-[#0B3D17] text-white border border-white/80 shadow-md hover:scale-105 transition cursor-pointer"
        >
          {collapsed ? (
            <FiChevronRight size={15} />
          ) : (
            <FiChevronLeft size={15} />
          )}
        </button>
      )}

      <nav
        aria-label="Sections"
        className={`ngf-glass-dark text-[#E7F0E9] h-full overflow-y-auto flex flex-col pt-[18px] pb-6 transition-all duration-300 ${
          collapsed ? "px-3.5 lg:px-2" : "px-3.5"
        }`}
      >
        {/* Overall completion card */}
        <div
          className={`rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/10 mb-3.5 shadow-inner ${
            collapsed ? "px-3.5 py-3.5 lg:px-2 lg:py-3 lg:text-center" : "px-3.5 py-3.5"
          }`}
          title={`Overall completion: ${overallProgress}%`}
        >
          <div
            className={`flex items-baseline justify-between text-xs uppercase tracking-wider text-[#CFE0D4] font-semibold ${
              collapsed ? "lg:flex-col lg:items-center lg:gap-1" : ""
            }`}
          >
            <span className={collapsed ? "lg:hidden" : ""}>
              {role === "mda" ? "Your sections" : "Form completion"}
            </span>
            <b
              className={`font-extrabold text-[#F6DE9C] leading-none tabular-nums tracking-tight ${
                collapsed ? "text-[26px] lg:text-[17px]" : "text-[26px]"
              }`}
            >
              {overallProgress}%
            </b>
          </div>
          <span className="block h-2 rounded-full bg-white/15 overflow-hidden my-2.5">
            <i
              className="block h-full bg-gradient-to-r from-[#F6DE9C] to-[#e6be53] rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(246,222,156,0.45)]"
              style={{ width: `${overallProgress}%` }}
            />
          </span>
          <small
            className={`hidden text-[11px] text-[#B9CCBE]/90 ${
              collapsed ? "" : "lg:block"
            }`}
          >
            {user.roleLabel} · {user.state}
          </small>
        </div>

        <button
          type="button"
          onClick={() => setShowAllOnMobile((prev) => !prev)}
          className="lg:hidden block w-full text-center border border-white/25 rounded-xl bg-white/5 text-[#CFE0D4] py-1.5 px-2.5 text-sm font-semibold mb-2 cursor-pointer"
        >
          {showAllOnMobile ? "Show current section only" : "Show all sections"}
        </button>

        {topSpecial.map((specialId) => {
          const active = activePage === specialId;
          const label = SPECIAL_PAGE_TITLES[specialId] ?? specialId;
          return (
            <button
              key={specialId}
              type="button"
              onClick={() => goToPage(specialId)}
              title={label}
              className={`block w-full text-left rounded-xl px-3 py-2 text-sm font-bold my-1 transition-all cursor-pointer ${
                collapsed ? "lg:px-1.5 lg:text-center" : ""
              } ${
                active
                  ? "bg-gradient-to-r from-[#F6DE9C] to-[#eed07c] text-[#0B3D17] shadow-md"
                  : "bg-white/[0.06] text-white/95 hover:bg-white/12 border border-white/[0.06]"
              }`}
            >
              <span className={collapsed ? "lg:hidden" : ""}>{label}</span>
              {collapsed && (
                <span className="hidden lg:inline text-xs font-extrabold uppercase">
                  {label.slice(0, 2)}
                </span>
              )}
            </button>
          );
        })}

        <div className="mt-1">
          {visibleSections.map((sec) => {
            const hasActivePage = sec.pages.some((p) => p.id === activePage);
            const isExpanded = Boolean(expandedSections[sec.id]);
            const hiddenOnMobile = !showAllOnMobile && !hasActivePage;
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
                {collapsed && (
                  <button
                    type="button"
                    onClick={() => {
                      goToPage(sec.pages[0]?.id || "p1");
                    }}
                    title={`${sec.n}. ${sec.name} (${pr}%)`}
                    className={`hidden lg:flex flex-col items-center justify-center w-full py-1.5 px-1 rounded-xl transition-all cursor-pointer ${
                      hasActivePage
                        ? "bg-white/[0.14] ring-1 ring-[#F6DE9C]/65"
                        : "hover:bg-white/[0.06]"
                    }`}
                  >
                    <span
                      className={`w-[28px] h-[28px] rounded-full grid place-items-center text-[13px] font-bold ${
                        hasActivePage
                          ? "bg-[#F6DE9C] text-[#0B3D17]"
                          : "bg-[#017F01] text-white"
                      }`}
                    >
                      {sec.n}
                    </span>
                    <span className="text-[10px] font-bold text-[#F6DE9C] tabular-nums mt-1">
                      {pr}%
                    </span>
                    <span className="block w-8 h-1 bg-white/15 rounded overflow-hidden mt-0.5">
                      <i
                        className="block h-full bg-[#F6DE9C] transition-all duration-300"
                        style={{ width: `${pr}%` }}
                      />
                    </span>
                  </button>
                )}

                <div className={collapsed ? "lg:hidden" : ""}>
                  <div className="flex items-center gap-1 w-full rounded-md hover:bg-white/[0.04] transition-colors">
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedSections((prev) => ({
                          ...prev,
                          [sec.id]: true,
                        }));
                        goToPage(sec.pages[0]?.id || "p1");
                      }}
                      className="flex items-center gap-2.5 flex-1 min-w-0 text-left py-1.5 pl-1 pr-1 min-h-[40px] font-bold text-white cursor-pointer"
                    >
                      <span
                        className={`flex-none w-[26px] h-[26px] rounded-full grid place-items-center text-[13px] font-bold transition-colors ${
                          hasActivePage
                            ? "bg-[#F6DE9C] text-[#0B3D17]"
                            : "bg-[#017F01] text-white"
                        }`}
                      >
                        {sec.n}
                      </span>
                      <span className="flex-1 text-[15px] leading-snug">
                        {sec.name}
                      </span>
                      <span className="text-[13px] text-[#F6DE9C] tabular-nums shrink-0">
                        {pr}%
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSection(sec.id)}
                      aria-expanded={isExpanded}
                      aria-label={
                        isExpanded
                          ? `Collapse ${sec.name}`
                          : `Expand ${sec.name}`
                      }
                      title={
                        isExpanded ? "Collapse section" : "Expand section"
                      }
                      className="flex-none w-7 h-7 rounded-lg grid place-items-center text-[#CFE0D4] hover:text-white hover:bg-white/10 transition-all cursor-pointer mr-0.5"
                    >
                      <FiChevronDown
                        size={16}
                        className={`transition-transform duration-200 ${
                          isExpanded ? "rotate-0" : "-rotate-90"
                        }`}
                      />
                    </button>
                  </div>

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

                  {isExpanded && (
                    <div className="pl-9 pt-1.5 space-y-0.5">
                      {sec.pages.map((p) => {
                        const isCurrent = activePage === p.id;
                        const isSaved = Boolean(portalState.saved[p.id]);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => goToPage(p.id)}
                            className={`block w-full text-left px-2.5 py-1.5 rounded-xl text-[13.5px] min-h-[36px] transition-all cursor-pointer ${
                              isCurrent
                                ? "bg-white/95 text-[#0B3D17] font-bold shadow-sm"
                                : "text-[#CFE0D4] hover:bg-white/[0.08]"
                            }`}
                          >
                            {p.title}
                            {p.chip ? ` ${p.chip}` : ""}
                            {isSaved && (
                              <small
                                className={`text-[11px] ml-1.5 ${
                                  isCurrent
                                    ? "text-[#017F01]"
                                    : "text-[#F6DE9C]"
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
              </div>
            );
          })}
        </div>

        {tailSpecial && (
          <button
            type="button"
            onClick={() => goToPage(tailSpecial.id)}
            title={tailSpecial.label}
            className={`flex items-center w-full text-left rounded-xl px-3 py-2 text-sm font-bold mt-2 transition-all cursor-pointer ${
              collapsed ? "lg:justify-center lg:px-2" : ""
            } ${
              activePage === tailSpecial.id
                ? "bg-gradient-to-r from-[#F6DE9C] to-[#eed07c] text-[#0B3D17] shadow-md"
                : "bg-white/[0.06] text-white hover:bg-white/12 border border-white/[0.06]"
            }`}
          >
            <span className={collapsed ? "lg:hidden" : ""}>
              {tailSpecial.label}
            </span>
            {collapsed && <FiEye size={17} className="hidden lg:block" />}
          </button>
        )}

        <button
          type="button"
          onClick={() => goToPage("comments")}
          title="Comments"
          className={`relative flex items-center justify-between w-full text-left rounded-xl px-3 py-2 text-sm font-bold mt-2 mb-4 transition-all cursor-pointer ${
            collapsed ? "lg:justify-center lg:px-2" : ""
          } ${
            activePage === "comments"
              ? "bg-gradient-to-r from-[#F6DE9C] to-[#eed07c] text-[#0B3D17] shadow-md"
              : "bg-white/[0.06] text-white hover:bg-white/12 border border-white/[0.06]"
          }`}
        >
          <span className={collapsed ? "lg:hidden" : ""}>Comments</span>
          {collapsed && (
            <FiMessageSquare size={17} className="hidden lg:block" />
          )}
          {openCommentsCount > 0 && (
            <span
              className={`rounded-full bg-[#C62828] text-white px-2 py-0.5 text-[11px] font-bold ${
                collapsed ? "lg:absolute lg:-top-1 lg:-right-1 lg:px-1.5" : ""
              }`}
            >
              {openCommentsCount}
            </span>
          )}
        </button>

        {/* Footer with Sign out (pinned at bottom like main dashboard Sidebar) */}
        <div className="mt-auto pt-4 border-t border-white/15 shrink-0">
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            title="Sign out"
            aria-label="Sign out"
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer text-[#E7F0E9] hover:bg-[#FBE6E3] hover:text-[#C62828] font-semibold text-sm ${
              collapsed ? "lg:justify-center lg:px-2" : ""
            }`}
          >
            <FiLogOut size={18} className="shrink-0" />
            <span className={collapsed ? "lg:hidden" : ""}>Sign out</span>
          </button>
        </div>
      </nav>

      {showLogoutConfirm && (
        <ConfirmPrompt
          message="Are you sure you want to sign out?"
          yesText="Sign out"
          noText="Cancel"
          onConfirm={() => {
            setShowLogoutConfirm(false);
            signOut();
          }}
          onClose={() => setShowLogoutConfirm(false)}
        />
      )}
    </aside>
  );
}
