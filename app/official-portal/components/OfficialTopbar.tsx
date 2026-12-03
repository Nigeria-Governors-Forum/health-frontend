"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiBell,
  FiMenu,
  FiMessageSquare,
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
    signOut,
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
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3.5 bg-white px-3 sm:px-6 py-2.5 border-b-[3px] border-[#017F01]">
      <button
        type="button"
        onClick={() => setMobileMenuOpen((prev) => !prev)}
        aria-label={
          mobileMenuOpen ? "Close sections menu" : "Open sections menu"
        }
        className="lg:hidden inline-flex items-center justify-center rounded-lg border border-[#D7DFD9] bg-[#EEF6EC] p-2 text-[#0B3D17] cursor-pointer"
      >
        {mobileMenuOpen ? <FiX size={18} /> : <FiMenu size={18} />}
      </button>

      <Image
        src="/images/ngf-logo.png"
        alt="Nigeria Governors' Forum"
        width={140}
        height={40}
        className="h-9 sm:h-10 w-auto"
        priority
      />

      <div className="leading-tight">
        <b className="block text-[17px] sm:text-[18px] font-bold text-[#0B3D17]">
          State Health Profile {currentYear}
        </b>
        <span className="hidden sm:block text-[13px] text-[#55615B]">
          {subtitleState}
        </span>
      </div>

      <span className="flex-1" />

      {savingDraft && (
        <span className="text-xs font-semibold text-[#55615B]">Saving…</span>
      )}

      {isNational && (
        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3D17]">
          <span className="hidden md:inline">State:</span>
          <select
            value={activeState}
            onChange={(e) => setActiveState(e.target.value)}
            aria-label="Active state profile"
            className="rounded-lg border-[1.5px] border-[#D7DFD9] bg-white px-2.5 py-1.5 text-xs font-bold text-[#0B3D17] focus:border-[#017F01] focus:outline-none"
          >
            {SHP_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      )}

      <span
        className={`inline-block rounded-full px-3 py-1 text-[13px] font-bold whitespace-nowrap ${pill.classes}`}
      >
        {pill.label}
      </span>

      {role === "dhprs" && (
        <button
          type="button"
          onClick={() => setMdaModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-[9px] border-[1.5px] border-[#017F01] bg-white px-3 py-1.5 text-sm font-bold text-[#017F01] hover:bg-[#EEF6EC] cursor-pointer"
        >
          <FiUsers size={15} />
          MDA officers
        </button>
      )}

      {(role === "h-admin" || role === "s-admin" || role === "ngf") && (
        <Link
          href="/dashboard"
          className="hidden sm:inline-flex items-center rounded-[9px] border-[1.5px] border-[#017F01] bg-white px-3 py-1.5 text-sm font-bold text-[#017F01] hover:bg-[#EEF6EC]"
        >
          Analytics Dashboard
        </Link>
      )}

      <button
        type="button"
        onClick={() => goToPage("comments")}
        className="relative inline-flex items-center gap-1.5 rounded-[9px] border border-[#D7DFD9] bg-[#EEF6EC] px-3 py-1.5 text-sm font-bold text-[#0B3D17] hover:bg-[#E4F3E5] cursor-pointer"
      >
        <FiMessageSquare size={16} />
        <span className="hidden sm:inline">Comments</span>
        {openCommentsCount > 0 && (
          <span className="rounded-full bg-[#C62828] px-1.5 py-0.5 text-[11px] font-bold text-white leading-none">
            {openCommentsCount}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => setNotificationsModalOpen(true)}
        aria-label="Notifications"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF6EC] text-[#0B3D17] hover:bg-[#E4F3E5] cursor-pointer"
      >
        <FiBell size={20} />
        {unreadNotificationsCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#C62828] px-1 text-[11px] font-bold text-white">
            {unreadNotificationsCount}
          </span>
        )}
      </button>

      <div className="hidden sm:flex flex-col text-right leading-[1.15]">
        <b className="text-[14px] text-[#1C2421]">{user.username}</b>
        <span className="text-[12px] text-[#55615B]">
          {user.roleLabel} · {orgDisplay}
        </span>
      </div>

      <button
        type="button"
        onClick={signOut}
        className="text-sm font-semibold text-[#017F01] underline underline-offset-3 hover:text-[#0B3D17] cursor-pointer"
      >
        Sign out
      </button>
    </header>
  );
}
