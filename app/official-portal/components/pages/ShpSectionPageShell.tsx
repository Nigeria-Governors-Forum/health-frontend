"use client";

import React, { useState } from "react";
import { FiLock } from "react-icons/fi";
import toast from "react-hot-toast";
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
    mdaApproveSection,
    mdaReturnToDhprs,
  } = useOfficialPortal();
  const [mdaReturning, setMdaReturning] = useState(false);
  const [mdaReturnNote, setMdaReturnNote] = useState("");

  if (!user) return null;

  const role = user.portalView || user.role;
  const pageDef = allPagesMap[pid];
  const secId = pageDef?.sec;

  const renderBanner = () => {
    if (!secId) return null;

    if (role === "mda") {
      if (portalState.status === "mda_review") {
        if (portalState.mdaDone[secId]) {
          return (
            <div className="bg-[#E4F3E5] border-l-[5px] border-[#017F01] rounded-lg px-4 py-3 mb-4 text-[15px]">
              <b>MDA Approval recorded</b> for this section. Once all assigned
              MDA sections are approved, it moves to the Honourable Commissioner
              for Health.
            </div>
          );
        }
        return (
          <div className="bg-white border-l-[5px] border-[#017F01] rounded-lg px-4 py-3 mb-4 text-[15px] space-y-2.5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span>
                <b>Pending MDA Officer Approval:</b> DHPRS has submitted{" "}
                <b>{visibleSections.map((s) => s.name).join(", ")}</b>. Review
                and approve to forward to the Commissioner, or return to the
                DHPRS for corrections.
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void mdaApproveSection(secId)}
                  className="min-h-[36px] rounded-[9px] bg-[#017F01] text-white font-bold px-3.5 py-1.5 text-sm hover:bg-[#016a01] cursor-pointer"
                >
                  Approve &amp; Send to Commissioner
                </button>
                <button
                  type="button"
                  onClick={() => setMdaReturning((v) => !v)}
                  className="min-h-[36px] rounded-[9px] bg-white text-[#C62828] ring-1 ring-inset ring-[#C62828] font-bold px-3 py-1.5 text-sm hover:bg-[#FFF8F7] cursor-pointer"
                >
                  Return to DHPRS
                </button>
              </div>
            </div>
            {mdaReturning && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  value={mdaReturnNote}
                  onChange={(e) => setMdaReturnNote(e.target.value)}
                  placeholder="Explain what DHPRS should fix before resubmitting..."
                  className="flex-1 min-w-[220px] border-[1.5px] border-[#D7DFD9] rounded-lg px-3 py-1.5 text-sm focus:border-[#017F01] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!mdaReturnNote.trim()) {
                      toast.error("Please enter a comment before returning.");
                      return;
                    }
                    void mdaReturnToDhprs(secId, mdaReturnNote).then(() => {
                      setMdaReturning(false);
                      setMdaReturnNote("");
                    });
                  }}
                  className="min-h-[36px] rounded-[9px] bg-[#C62828] text-white font-bold px-3 py-1.5 text-sm hover:bg-[#a91e1e] cursor-pointer"
                >
                  Confirm Return
                </button>
              </div>
            )}
          </div>
        );
      }

      if (
        portalState.status === "submitted" ||
        portalState.status === "approved" ||
        portalState.status === "published"
      ) {
        return (
          <div className="bg-[#E4F3E5] border-l-[5px] border-[#017F01] rounded-lg px-4 py-3 mb-4 text-[15px] flex items-center gap-2">
            <FiLock className="text-[#017F01] shrink-0" size={16} />
            <span>
              {portalState.status === "submitted"
                ? "MDA approved. Currently awaiting Honourable Commissioner review."
                : portalState.status === "approved"
                  ? "Approved by the Commissioner. Awaiting NGF final approval & publication."
                  : "Final approval granted and published to the Analytics Dashboard by NGF."}
            </span>
          </div>
        );
      }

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
          <b>Returned for corrections.</b>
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
      const lockText =
        portalState.status === "mda_review"
          ? "awaiting MDA Officer approval"
          : portalState.status === "submitted"
            ? "with the Honourable Commissioner for Health"
            : portalState.status === "approved"
              ? "approved by the Commissioner and awaiting NGF final approval & publication"
              : "approved and published by NGF";
      return (
        <div className="bg-white border-l-[5px] border-[#B8860B] rounded-lg px-4 py-3 mb-4 text-[15px] flex items-center gap-2">
          <FiLock className="text-[#B8860B] shrink-0" size={16} />
          <span>
            The form is locked while {lockText}. NGF can reopen it on request.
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
