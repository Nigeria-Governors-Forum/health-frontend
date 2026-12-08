"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiBell,
  FiMenu,
  FiMessageSquare,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import {
  type SubmissionStatus,
  useOfficialPortal,
} from "../context/OfficialPortalContext";
import { SHP_STATES } from "../data/shpData";

const STATUS_CONFIG: Record<
  SubmissionStatus,
  { label: string; classes: string }
> = {
  draft: { label: "Draft (DHPRS)", classes: "bg-[#EEF6EC] text-[#017F01]" },
  mda_review: {
    label: "Awaiting MDA approval",
    classes: "bg-[#FFF3D1] text-[#7a5a06]",
  },
  submitted: {
    label: "Awaiting Commissioner approval",
    classes: "bg-[#FFF3D1] text-[#7a5a06]",
  },
  returned: {
    label: "Returned to DHPRS",
    classes: "bg-[#FBE6E3] text-[#C62828]",
  },
  approved: {
    label: "Commissioner approved · Awaiting NGF",
    classes: "bg-[#E4F3E5] text-[#155D27]",
  },
  published: {
    label: "Published by NGF",
    classes: "bg-[#017F01] text-white",
  },
};

export default function OfficialTopbar() {
  const {
    user,
    currentYear,
    isNational,
    activeState,
    setActiveState,
    savingDraft,
    status,
    openCommentsCount,
    goToPage,
    unreadNotificationsCount,
    setMdaModalOpen,
    setNotificationsModalOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
  } = useOfficialPortal();

  if (!user) return null;

  const role = user.portalView || user.role;
  const pill = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;
  const subtitleState =
    user.state && user.state !== "All"
      ? `${user.state} State · Data collection`
      : "National Secretariat · Portal";

  const orgDisplay =
    user.organization ||
    (user.state && user.state !== "All"
      ? `${user.state} State Ministry of Health`
      : "Nigeria Governors' Forum");

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3.5 bg-white/75 backdrop-blur-xl px-3 sm:px-6 py-2.5 border-b border-emerald-950/10 shadow-[0_6px_28px_-10px_rgba(11,61,23,0.14)] after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:bg-gradient-to-r after:from-[#0B3D17] after:via-[#017F01] after:to-[#B8860B]">
      <button
        type="button"
        onClick={() => setMobileMenuOpen((prev) => !prev)}
        aria-label={
          mobileMenuOpen ? "Close sections menu" : "Open sections menu"
        }
        className="lg:hidden inline-flex items-center justify-center rounded-xl border border-emerald-950/10 bg-white/80 p-2 text-[#0B3D17] shadow-xs hover:bg-[#EEF6EC] cursor-pointer"
      >
        {mobileMenuOpen ? <FiX size={18} /> : <FiMenu size={18} />}
      </button>

      <Image
        src="/images/ngf-logo.png"
        alt="Nigeria Governors' Forum"
        width={140}
        height={40}
        className="h-9 sm:h-10 w-auto drop-shadow-xs"
        priority
      />

      <div className="leading-tight">
        <b className="block text-[17px] sm:text-[18px] font-extrabold tracking-tight text-[#0B3D17]">
          State Health Profile {currentYear}
        </b>
        <span className="hidden sm:block text-[12px] font-medium text-[#4D6354]">
          {subtitleState}
        </span>
      </div>

      <span className="flex-1" />

      {savingDraft && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-2.5 py-1 text-xs font-semibold text-[#4D6354] border border-emerald-950/10">
          <span className="h-1.5 w-1.5 rounded-full bg-[#017F01] animate-pulse" />
          Saving…
        </span>
      )}

      {isNational && (
        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3D17]">
          <span className="hidden md:inline">State:</span>
          <select
            value={activeState}
            onChange={(e) => setActiveState(e.target.value)}
            aria-label="Active state profile"
            className="rounded-xl border border-emerald-950/15 bg-white/85 backdrop-blur-sm px-3 py-1.5 text-xs font-bold text-[#0B3D17] shadow-xs focus:border-[#017F01] focus:outline-none focus:ring-2 focus:ring-[#017F01]/20"
          >
            {SHP_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      )}

      {/* <span
        className={`inline-block rounded-full px-3 py-1 text-[12px] font-bold whitespace-nowrap shadow-xs ring-1 ring-inset ring-black/5 ${pill.classes}`}
      >
        {pill.label}
      </span> */}

      {/* {role === "dhprs" && (
        <button
          type="button"
          onClick={() => setMdaModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#017F01]/35 bg-white/80 px-3 py-1.5 text-sm font-bold text-[#017F01] shadow-xs hover:bg-[#EEF6EC] transition cursor-pointer"
        >
          <FiUsers size={15} />
          MDA officers
        </button>
      )}

      {(role === "h-admin" || role === "s-admin" || role === "ngf") && (
        <Link
          href="/dashboard"
          className="hidden sm:inline-flex items-center rounded-xl border border-[#017F01]/35 bg-white/80 px-3 py-1.5 text-sm font-bold text-[#017F01] shadow-xs hover:bg-[#EEF6EC] transition"
        >
          Analytics Dashboard
        </Link>
      )} */}

      <button
        type="button"
        onClick={() => goToPage("comments")}
        className="relative inline-flex items-center gap-1.5 rounded-xl border border-emerald-950/10 bg-[#EEF6EC]/85 px-3 py-1.5 text-sm font-bold text-[#0B3D17] shadow-xs hover:bg-[#E1EFE0] transition cursor-pointer"
      >
        <FiMessageSquare size={16} />
        <span className="hidden sm:inline">Comments</span>
        {openCommentsCount > 0 && (
          <span className="rounded-full bg-[#C62828] px-1.5 py-0.5 text-[11px] font-bold text-white leading-none shadow-xs">
            {openCommentsCount}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => setNotificationsModalOpen(true)}
        aria-label="Notifications"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-950/10 bg-[#EEF6EC]/85 text-[#0B3D17] shadow-xs hover:bg-[#E1EFE0] transition cursor-pointer"
      >
        <FiBell size={19} />
        {unreadNotificationsCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#C62828] px-1 text-[11px] font-bold text-white shadow-xs">
            {unreadNotificationsCount}
          </span>
        )}
      </button>

      <div className="flex items-center gap-2.5 pl-1">
        <div className="hidden sm:flex flex-col text-right leading-[1.2]">
          <b className="text-[13px] font-bold text-[#0B3D17]">
            {user.username}
          </b>
          <span className="text-[11px] text-[#55615B]">
            {/* {user.roleLabel} · */}
            {orgDisplay}
          </span>
        </div>

        <div
          title={`${user.username} · ${user.roleLabel} (${orgDisplay})`}
          aria-label={`${user.username} (${user.roleLabel})`}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-950/15 bg-gradient-to-br from-[#0B3D17] to-[#017F01] text-white shadow-xs"
        >
          <FiUser size={18} />
        </div>
      </div>
    </header>
  );
}
