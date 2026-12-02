"use client";

import React from "react";
import { FiLock } from "react-icons/fi";
import { useOfficialPortal } from "../../context/OfficialPortalContext";
import { PageFooterNav } from "../ShpFieldHelpers";

export default function ShpSectionPageShell({
  pid,
  children,
}: {
  pid: string;
  children: React.ReactNode;
}) {
  const {
    user,
    sections,
    visibleSections,
    allPagesMap,
    portalState,
    locked,
    mdaReturnSection,
  } = useOfficialPortal();

  if (!user) return null;

  const role = user.portalView || user.role;
  const pageDef = allPagesMap[pid];
  const secId = pageDef?.sec;

  const renderBanner = () => {
    if (!secId) return null;

    if (role === "mda") {
      if (portalState.mdaDone[secId]) {
        return (
          <div className="bg-white border-l-[5px] border-[#B8860B] rounded-lg px-4 py-3 mb-4 text-[15px]">
            You returned this section to the DHPRS. It is read only unless the
            DHPRS reopens it.
          </div>
        );
      }
      return (
        <div className="bg-white border-l-[5px] border-[#B8860B] rounded-lg px-4 py-3 mb-4 text-[15px] flex flex-wrap items-center gap-2.5">
          <FiLock className="text-[#B8860B] shrink-0" size={16} />
          <span>
            Guest access: you can fill only{" "}
            <b>{visibleSections.map((s) => s.name).join(", ")}</b>. When it is
            complete, return it to the DHPRS.
          </span>
          <button
            type="button"
            onClick={() => mdaReturnSection(secId)}
            className="min-h-[36px] rounded-[9px] bg-[#017F01] text-white font-bold px-3 py-1.5 text-sm hover:bg-[#016a01] cursor-pointer"
          >
            Return section to the DHPRS
          </button>
        </div>
      );
    }

    if (role === "dhprs" && portalState.status === "returned") {
      const returnedSecs = sections.filter(
        (s) => portalState.approvals[s.id]?.st === "returned",
      );
      return (
        <div className="bg-[#FFF8F7] border-l-[5px] border-[#C62828] rounded-lg px-4 py-3 mb-4 text-[15px] flex flex-wrap items-center gap-2">
          <b>Returned by the Commissioner.</b>
          {returnedSecs.map((s) => (
            <span key={s.id}>
              {s.name}: &ldquo;{portalState.approvals[s.id]?.note}&rdquo;
            </span>
          ))}
          <span>
            Make the changes, then resubmit from Preview and submit.
          </span>
        </div>
      );
    }

    if (role === "dhprs" && locked) {
      return (
        <div className="bg-white border-l-[5px] border-[#B8860B] rounded-lg px-4 py-3 mb-4 text-[15px] flex items-center gap-2">
          <FiLock className="text-[#B8860B] shrink-0" size={16} />
          <span>
            The form is locked while it is{" "}
            {portalState.status === "approved"
              ? "approved"
              : "with the Commissioner"}
            . NGF can reopen it on request.
          </span>
        </div>
      );
    }

    if (
      role === "hch" ||
      role === "ngf" ||
      role === "h-admin" ||
      role === "s-admin"
    ) {
      return (
        <div className="bg-white border-l-[5px] border-[#B8860B] rounded-lg px-4 py-3 mb-4 text-[15px]">
          Read only. Use the comment buttons to leave a comment on any field,
          page or section.
        </div>
      );
    }

    return null;
  };

  return (
    <div>
      {renderBanner()}
      {children}
      <PageFooterNav pid={pid} />
    </div>
  );
}
