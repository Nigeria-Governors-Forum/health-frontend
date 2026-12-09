"use client";

import React, { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { SHP_STATES } from "../data/shpData";
import {
  formatShownValue,
  ShpCheckIssue,
  TAG_LABELS,
} from "../data/shpEngine";
import { useOfficialPortal } from "../context/OfficialPortalContext";
import ShpPagePreviewDispatcher from "./pages/ShpPagePreviewDispatcher";

function IssuesAccordion({
  list,
  warn,
}: {
  list: ShpCheckIssue[];
  warn?: boolean;
}) {
  const { allPagesMap, goToPage } = useOfficialPortal();
  if (list.length === 0) return null;

  const grouped: Record<string, ShpCheckIssue[]> = {};
  list.forEach((item) => {
    (grouped[item.pid] = grouped[item.pid] || []).push(item);
  });

  return (
    <div className="space-y-2 mb-4">
      {Object.keys(grouped).map((pid) => (
        <details
          key={pid}
          open={!warn}
          className="border border-[#D7DFD9] rounded-[10px] px-3.5 py-2"
        >
          <summary className="cursor-pointer flex justify-between gap-2.5 font-semibold text-sm">
            <b>{allPagesMap[pid]?.title || pid}</b>
            <span
              className={`font-bold ${
                warn ? "text-[#7a5a06]" : "text-[#C62828]"
              }`}
            >
              {grouped[pid].length} {warn ? "warning" : "item"}
              {grouped[pid].length > 1 ? "s" : ""}
            </span>
          </summary>
          <ul className="mt-2 mb-1 pl-4 list-disc space-y-1 text-sm">
            {grouped[pid].map((x, idx) => (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => goToPage(x.pid, x.fid)}
                  className="text-left text-[#017F01] underline underline-offset-2 font-medium cursor-pointer"
                >
                  {x.msg}
                </button>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

function ApprovalPipelineBar({ status }: { status: string }) {
  const rank =
    status === "published"
      ? 4
      : status === "approved"
        ? 3
        : status === "submitted"
          ? 2
          : status === "mda_review"
            ? 1
            : 0;
  const steps = [
    { n: 1, label: "DHPRS Submitted" },
    { n: 2, label: "MDA Officer Approved" },
    { n: 3, label: "Commissioner Approved" },
    { n: 4, label: "NGF Final Approved & Published" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-5">
      {steps.map((step) => {
        const done = rank >= step.n;
        const active = rank === step.n - 1 && status !== "returned";
        return (
          <div
            key={step.n}
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold flex items-center gap-2.5 backdrop-blur-sm shadow-xs transition-all ${
              done
                ? "border-[#017F01]/40 bg-gradient-to-br from-[#E4F3E5]/95 to-[#D5EED7]/85 text-[#155D27]"
                : active
                  ? "border-[#B8860B]/40 bg-gradient-to-br from-[#FFF6DA]/95 to-[#FDEEC3]/85 text-[#7a5a06] ring-2 ring-[#B8860B]/15"
                  : "border-[#D7DFD9]/80 bg-white/75 text-[#55615B]"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full grid place-items-center text-[11px] shrink-0 ${
                done
                  ? "bg-[#017F01] text-white"
                  : active
                    ? "bg-[#B8860B] text-white"
                    : "bg-[#D7DFD9] text-[#3d4641]"
              }`}
            >
              {done ? "✓" : step.n}
            </span>
            <span>{step.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export function SubmitPreviewView() {
  const {
    user,
    currentYear,
    visibleSections,
    fields,
    portalState,
    stateLgas,
    checks,
    locked,
    submitToCommissioner,
    demoFillRemaining,
  } = useOfficialPortal();

  const [submittedModalOpen, setSubmittedModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const role = user?.portalView || user?.role;
  const canSubmit = role === "dhprs" && !locked;
  const { E, W } = checks;

  const handleCopyCsv = () => {
    const csv = [
      "field_id,label,value,filled_by",
      ...Object.values(fields)
        .filter((f) => f.src !== "calc")
        .map((f) =>
          [
            f.id,
            f.label,
            formatShownValue(f, portalState.values[f.id], stateLgas.length),
            TAG_LABELS[f.src],
          ]
            .map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`)
            .join(","),
        ),
    ].join("\n");

    navigator.clipboard?.writeText(csv).then(
      () => toast.success("State submission copied as CSV."),
      () => toast.error("Copy was blocked by the browser."),
    );
  };

  return (
    <div className="ngf-glass-panel rounded-2xl p-4 sm:p-8">
      <h2 className="text-2xl sm:text-[34px] font-bold text-[#017F01] mb-3.5">
        {role === "dhprs" ? "Preview and submit" : "Preview the profile"}
      </h2>

      <ApprovalPipelineBar status={portalState.status} />

      {portalState.status === "published" ? (
        <div className="bg-[#E4F3E5] border-l-[5px] border-[#017F01] rounded-lg px-4 py-3 mb-4 text-[15px]">
          <b>Final approval granted by NGF &amp; published.</b> Data is now live
          on the Analytics Dashboard.
        </div>
      ) : portalState.status === "approved" ? (
        <div className="bg-[#E4F3E5] border-l-[5px] border-[#017F01] rounded-lg px-4 py-3 mb-4 text-[15px]">
          <b>Approved by the Honourable Commissioner for Health.</b> Now
          awaiting NGF final approval before publishing to the dashboard.
        </div>
      ) : portalState.status === "submitted" ? (
        <div className="bg-white border-l-[5px] border-[#B8860B] border border-[#D7DFD9] rounded-lg px-4 py-3 mb-4 text-[15px]">
          <b>MDA Officer approved.</b> Now awaiting review and approval by the
          Honourable Commissioner for Health.
        </div>
      ) : portalState.status === "mda_review" ? (
        <div className="bg-white border-l-[5px] border-[#B8860B] border border-[#D7DFD9] rounded-lg px-4 py-3 mb-4 text-[15px]">
          <b>Submitted by DHPRS.</b> Currently awaiting MDA Officer approval
          before moving to the Commissioner.
        </div>
      ) : E.length > 0 ? (
        <div className="bg-[#FFF8F7] border-l-[5px] border-[#C62828] rounded-lg px-4 py-3 mb-4 text-[15px]">
          <b>
            {E.length} item{E.length > 1 ? "s" : ""} to fix before you can
            submit.
          </b>{" "}
          Select an item to go straight to it.
        </div>
      ) : (
        <div className="bg-[#E4F3E5] border-l-[5px] border-[#017F01] rounded-lg px-4 py-3 mb-4 text-[15px]">
          <b>Ready to submit.</b> Every required field is complete and every
          tally adds up.
        </div>
      )}

      {!locked && <IssuesAccordion list={E} />}
      {!locked && W.length > 0 && (
        <>
          <h3 className="text-lg font-bold text-[#0B3D17] mt-4 mb-2">
            Warnings (these do not block submission)
          </h3>
          <IssuesAccordion list={W} warn />
        </>
      )}

      <div className="flex flex-wrap items-center gap-2.5 my-4">
        {canSubmit && (
          <button
            type="button"
            disabled={E.length > 0 || submitting}
            onClick={async () => {
              if (E.length > 0 || submitting) return;
              setSubmitting(true);
              try {
                const ok = await submitToCommissioner();
                if (ok) {
                  setSubmittedModalOpen(true);
                }
              } finally {
                setSubmitting(false);
              }
            }}
            className="min-h-[44px] rounded-[9px] bg-[#017F01] text-white font-bold px-5 py-2 text-sm hover:bg-[#016a01] disabled:bg-[#B9C4BD] disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting
              ? "Submitting..."
              : E.length > 0
                ? `Fix ${E.length} error(s) to submit`
                : "Submit for MDA Officer Approval"}
          </button>
        )}
        {canSubmit && E.length > 0 && (
          <button
            type="button"
            onClick={demoFillRemaining}
            className="min-h-[44px] rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC] cursor-pointer"
          >
            Fill sample remaining gaps
          </button>
        )}
        <button
          type="button"
          onClick={handleCopyCsv}
          className="min-h-[44px] rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC] cursor-pointer"
        >
          Copy state&apos;s copy (CSV)
        </button>
      </div>

      <h3 className="text-lg font-bold text-[#0B3D17] mt-6 mb-3">
        Preview: State Health Profile {currentYear}
      </h3>
      <div className="bg-[#F3F8F2] rounded-[10px] p-3 sm:p-5 space-y-6">
        {visibleSections.map((sec) => (
          <div key={sec.id}>
            <h3 className="text-xl font-bold text-[#0B3D17] mb-3">
              {sec.n}. {sec.name}
            </h3>
            {sec.pages.map((p) => (
              <ShpPagePreviewDispatcher key={p.id} pid={p.id} />
            ))}
          </div>
        ))}
      </div>

      {submittedModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/45 p-4"
          onClick={() => setSubmittedModalOpen(false)}
        >
          <div
            className="bg-white rounded-[14px] w-full max-w-[480px] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#0B3D17] mb-2">Submitted</h3>
            <p className="text-lg font-bold text-[#0B3D17] mb-2">
              Submitted for MDA Officer approval.
            </p>
            <p className="text-sm text-[#55615B]">
              Once approved by the MDA Officer and the Honourable Commissioner for
              Health, NGF will grant final approval and publish to the dashboard.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSubmittedModalOpen(false)}
                className="rounded-[9px] bg-[#017F01] text-white font-bold px-5 py-2 text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function CommissionerReviewView() {
  const {
    sections,
    portalState,
    goToPage,
    approveSection,
    returnSectionWithNote,
    giveFinalApproval,
  } = useOfficialPortal();

  const [returnTargetSec, setReturnTargetSec] = useState<string | null>(null);
  const [returnNote, setReturnNote] = useState("");

  const st = portalState.status;
  const allApproved = sections.every(
    (s) => portalState.approvals[s.id]?.st === "approved",
  );

  const msg =
    st === "draft"
      ? "Nothing to approve yet. The DHPRS has not submitted the form."
      : st === "mda_review"
        ? "DHPRS submitted the form — awaiting MDA Officer approval before Commissioner review."
        : st === "returned"
          ? "Returned to the DHPRS. It returns here after DHPRS resubmits and MDA Officer approves."
          : st === "approved"
            ? "You have given Commissioner approval. Forwarded to NGF for final approval and dashboard publication."
            : st === "published"
              ? "NGF has granted final approval and published this submission to the Analytics Dashboard."
              : "MDA Officer approved the submission. Approve each section (or return with comments), then grant Commissioner approval.";

  return (
    <div className="ngf-glass-panel rounded-2xl p-4 sm:p-8">
      <h2 className="text-2xl sm:text-[34px] font-bold text-[#017F01] mb-3.5">
        Commissioner review
      </h2>

      <ApprovalPipelineBar status={st} />

      <div
        className={`border-l-[5px] rounded-lg px-4 py-3 mb-5 text-[15px] ${
          st === "approved" || st === "published"
            ? "bg-[#E4F3E5] border-[#017F01]"
            : "bg-[#F3F8F2] border-[#B8860B]"
        }`}
      >
        {msg}
      </div>

      <div className="space-y-2.5">
        {sections.map((s) => {
          const appr = portalState.approvals[s.id];
          const chipCls =
            appr?.st === "approved"
              ? "bg-[#E4F3E5] text-[#155D27]"
              : appr?.st === "returned"
                ? "bg-[#FBE6E3] text-[#C62828]"
                : "bg-[#E9ECEB] text-[#3d4641]";
          const chipLabel =
            appr?.st === "approved"
              ? "Approved"
              : appr?.st === "returned"
                ? "Returned"
                : "Awaiting review";

          return (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 border border-[#D7DFD9] rounded-[10px] px-3.5 py-2.5"
            >
              <div>
                <b>
                  {s.n}. {s.name}
                </b>
                <span
                  className={`inline-block text-[11px] font-bold rounded-full px-2 py-0.5 ml-2 ${chipCls}`}
                >
                  {chipLabel}
                </span>
                {appr?.note && (
                  <p className="text-sm text-[#55615B] mt-1">
                    Your comment: {appr.note}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(s.pages[0]?.id || "p1")}
                  className="text-sm font-semibold text-[#017F01] underline cursor-pointer"
                >
                  View
                </button>
                {st === "submitted" && appr?.st !== "approved" && (
                  <>
                    <button
                      type="button"
                      onClick={() => approveSection(s.id)}
                      className="rounded-[9px] bg-[#017F01] text-white font-bold px-3 py-1.5 text-xs hover:bg-[#016a01] cursor-pointer"
                    >
                      Approve section
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReturnTargetSec(s.id);
                        setReturnNote("");
                      }}
                      className="rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-3 py-1.5 text-xs hover:bg-[#EEF6EC] cursor-pointer"
                    >
                      Return with comments
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {st === "submitted" && (
        <div className="flex flex-wrap items-center gap-3 mt-5">
          <button
            type="button"
            disabled={!allApproved}
            onClick={giveFinalApproval}
            className="min-h-[44px] rounded-[9px] bg-[#017F01] text-white font-bold px-5 py-2 text-sm hover:bg-[#016a01] disabled:bg-[#B9C4BD] disabled:cursor-not-allowed cursor-pointer"
          >
            Give Commissioner Approval
          </button>
          <span className="text-sm text-[#55615B]">
            {allApproved
              ? "All sections approved. Next step: NGF final approval & publication."
              : "Commissioner approval opens once every section is approved."}
          </span>
        </div>
      )}

      {returnTargetSec && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/45 p-4"
          onClick={() => setReturnTargetSec(null)}
        >
          <div
            className="bg-white rounded-[14px] w-full max-w-[480px] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#0B3D17] mb-2">
              Return with comments
            </h3>
            <p className="text-sm text-[#1C2421] mb-3">
              Tell the DHPRS what needs to change in{" "}
              <b>{sections.find((s) => s.id === returnTargetSec)?.name}</b>.
            </p>
            <textarea
              rows={4}
              value={returnNote}
              onChange={(e) => setReturnNote(e.target.value)}
              aria-label="Comment for the DHPRS"
              className="w-full border-[1.5px] border-[#D7DFD9] rounded-lg p-2.5 text-sm focus:border-[#017F01] focus:outline-none"
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setReturnTargetSec(null)}
                className="rounded-[9px] px-4 py-2 text-sm font-semibold text-[#55615B] hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!returnNote.trim()) {
                    toast.error("Please enter a comment.");
                    return;
                  }
                  returnSectionWithNote(returnTargetSec, returnNote);
                  setReturnTargetSec(null);
                }}
                className="rounded-[9px] bg-[#017F01] text-white font-bold px-4 py-2 text-sm hover:bg-[#016a01] cursor-pointer"
              >
                Return to the DHPRS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function NgfProgressDashboardView() {
  const {
    user,
    activeState,
    setActiveState,
    stateSubmissions,
    overallProgress,
    portalState,
    locked,
    goToPage,
    setResolveCommentTarget,
    setReopenCommentTarget,
    jumpToCommentTarget,
    reopenForm,
    publishToDashboard,
    setDictionaryModalOpen,
  } = useOfficialPortal();

  const activeStateName = activeState || "Abia";
  const [expandedHistoryStates, setExpandedHistoryStates] = useState<
    Record<string, boolean>
  >(() => ({ [activeStateName]: true }));
  const [historySearch, setHistorySearch] = useState("");

  const questions = portalState.comments.filter((c) => {
    if (c.kind !== "question") return false;
    const rec = c.recipientRoles?.length
      ? c.recipientRoles
      : c.recipientRole
        ? [c.recipientRole]
        : [];
    return rec.length === 0 || rec.includes("ngf");
  });
  const stLabel: Record<string, string> = {
    draft: "In progress (DHPRS)",
    mda_review: "Awaiting MDA Approval",
    submitted: "Awaiting Commissioner",
    returned: "Returned to DHPRS",
    approved: "Ready for NGF Final Approval",
    published: "Approved & Published",
  };
  const chipCls: Record<string, string> = {
    draft: "bg-[#EEF6EC] text-[#017F01]",
    mda_review: "bg-[#FFF3D1] text-[#7a5a06]",
    submitted: "bg-[#FFF3D1] text-[#7a5a06]",
    returned: "bg-[#FBE6E3] text-[#C62828]",
    approved: "bg-[#E4F3E5] text-[#155D27]",
    published: "bg-[#017F01] text-white",
  };
  const lastHist = portalState.history[portalState.history.length - 1];

  const stateHistoryList = SHP_STATES.map((stateName) => {
    const isSelected = stateName.toLowerCase() === activeStateName.toLowerCase();
    const savedSub = stateSubmissions.find(
      (item) => (item.state || "").toLowerCase() === stateName.toLowerCase(),
    );
    const rawHistory = isSelected
      ? portalState.history
      : Array.isArray(savedSub?.history)
        ? savedSub.history
        : [];
    const status = (isSelected ? portalState.status : savedSub?.status) || "draft";
    return {
      state: stateName,
      isSelected,
      status,
      hasSubmission: Boolean(isSelected || savedSub),
      items: Array.isArray(rawHistory) ? rawHistory : [],
    };
  }).filter((entry) => {
    if (!entry.hasSubmission && entry.items.length === 0) return false;
    const q = historySearch.trim().toLowerCase();
    if (!q) return true;
    return entry.state.toLowerCase().includes(q);
  });

  const toggleHistoryState = (stateName: string) => {
    setExpandedHistoryStates((prev) => ({
      ...prev,
      [stateName]: !prev[stateName],
    }));
  };

  const expandAllHistories = () => {
    const next: Record<string, boolean> = {};
    stateHistoryList.forEach((entry) => {
      next[entry.state] = true;
    });
    setExpandedHistoryStates(next);
  };

  const collapseAllHistories = () => {
    setExpandedHistoryStates({});
  };

  return (
    <div className="ngf-glass-panel rounded-2xl p-4 sm:p-8">
      <h2 className="text-2xl sm:text-[34px] font-bold text-[#017F01] mb-4">
        Progress dashboard: 36 States and the FCT
      </h2>

      <ApprovalPipelineBar status={portalState.status} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <div className="bg-[#F3F8F2] rounded-xl p-3.5">
          <b className="block text-[32px] font-bold text-[#017F01]">1</b>
          <span className="text-sm text-[#55615B]">form opened</span>
        </div>
        <div className="bg-[#F3F8F2] rounded-xl p-3.5">
          <b className="block text-[32px] font-bold text-[#017F01]">
            {portalState.status === "draft" ||
            portalState.status === "returned"
              ? 0
              : 1}
          </b>
          <span className="text-sm text-[#55615B]">submitted</span>
        </div>
        <div className="bg-[#F3F8F2] rounded-xl p-3.5">
          <b className="block text-[32px] font-bold text-[#017F01]">
            {portalState.status === "approved" ||
            portalState.status === "published"
              ? 1
              : 0}
          </b>
          <span className="text-sm text-[#55615B]">
            {portalState.status === "published"
              ? "published by NGF"
              : "ready for NGF"}
          </span>
        </div>
        <div className="bg-[#F3F8F2] rounded-xl p-3.5">
          <b className="block text-[32px] font-bold text-[#017F01]">
            {questions.length}
          </b>
          <span className="text-sm text-[#55615B]">questions from states</span>
        </div>
      </div>

      <div className="overflow-x-auto mb-6">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="bg-[#0B3D17] text-white text-left">
              <th className="py-2.5 px-3 rounded-tl-[10px]">State</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Progress</th>
              <th className="py-2.5 px-3">Last activity</th>
              <th className="py-2.5 px-3 rounded-tr-[10px]" />
            </tr>
          </thead>
          <tbody>
            {SHP_STATES.map((s) => {
              const savedSub = stateSubmissions.find(
                (item) =>
                  (item.state || "").toLowerCase() === s.toLowerCase(),
              );
              const isSelected =
                s.toLowerCase() === activeStateName.toLowerCase();
              const rowStatus = isSelected
                ? portalState.status
                : savedSub?.status;
              const rowHist = isSelected
                ? lastHist
                : Array.isArray(savedSub?.history) && savedSub.history.length
                  ? savedSub.history[savedSub.history.length - 1]
                  : null;
              const isOpened = Boolean(isSelected || savedSub);
              const isRowLocked =
                rowStatus === "mda_review" ||
                rowStatus === "submitted" ||
                rowStatus === "approved" ||
                rowStatus === "published";

              return isOpened ? (
                <tr key={s} className={isSelected ? "bg-[#FFF3D1]" : ""}>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] font-bold">
                    {s}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    <span
                      className={`inline-block text-[11px] font-bold rounded-full px-2 py-0.5 ${chipCls[rowStatus] || chipCls.draft}`}
                    >
                      {stLabel[rowStatus] || stLabel.draft}
                    </span>
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] whitespace-nowrap">
                    {isSelected ? (
                      <>
                        <span className="inline-block w-[90px] h-1 bg-[#dfe6e1] rounded align-middle overflow-hidden mr-1.5">
                          <i
                            className="block h-full bg-[#017F01]"
                            style={{ width: `${overallProgress}%` }}
                          />
                        </span>
                        {overallProgress}%
                      </>
                    ) : (
                      <span className="text-xs text-[#55615B]">Saved in DB</span>
                    )}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9]">
                    {rowHist ? `${rowHist.at}: ${rowHist.what}` : ""}
                  </td>
                  <td className="py-2 px-3 border-b border-dashed border-[#D7DFD9] whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveState(s);
                        goToPage("p1");
                      }}
                      className="text-[#017F01] font-semibold underline cursor-pointer"
                    >
                      View form
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toast(`Reminder queued for ${s} DHPRS.`)
                      }
                      className="text-[#017F01] font-semibold underline cursor-pointer"
                    >
                      Send reminder
                    </button>
                    {isSelected && isRowLocked && (
                      <button
                        type="button"
                        onClick={reopenForm}
                        className="text-[#017F01] font-semibold underline cursor-pointer"
                      >
                        Reopen form
                      </button>
                    )}
                    {savedSub && rowStatus === "approved" ? (
                      <button
                        type="button"
                        onClick={() => void publishToDashboard(s)}
                        className="rounded-md bg-[#017F01] text-white font-bold px-2.5 py-1 text-xs hover:bg-[#016a01] cursor-pointer"
                      >
                        NGF Final Approve &amp; Publish
                      </button>
                    ) : savedSub && rowStatus === "published" ? (
                      <button
                        type="button"
                        onClick={() => void publishToDashboard(s)}
                        className="text-[#0B3D17] font-semibold underline cursor-pointer"
                      >
                        Republish
                      </button>
                    ) : savedSub ? (
                      <span
                        className="text-xs font-semibold text-[#55615B]"
                        title="DHPRS -> MDA Officer -> Commissioner approvals are required before NGF final approval & publish"
                      >
                        Awaiting prior approvals
                      </span>
                    ) : null}
                  </td>
                </tr>
              ) : (
                <tr key={s} className="text-[#8b968f]">
                  <td className="py-1.5 px-3 border-b border-dashed border-[#D7DFD9]">
                    {s}
                  </td>
                  <td
                    colSpan={4}
                    className="py-1.5 px-3 border-b border-dashed border-[#D7DFD9]"
                  >
                    Awaiting opening{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveState(s);
                        goToPage("p1");
                      }}
                      className="ml-2 text-xs text-[#017F01] underline cursor-pointer"
                    >
                      Open form
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-bold text-[#0B3D17]">
              Questions from states
            </h3>
            <button
              type="button"
              onClick={() => goToPage("comments")}
              className="text-xs font-bold text-[#017F01] underline cursor-pointer"
            >
              View all comments ({portalState.comments.length})
            </button>
          </div>
          {questions.length > 0 ? (
            <ul className="space-y-2">
              {questions.map((c, i) => {
                const isResolved = c.status === "resolved";
                return (
                  <li
                    key={c.id ?? i}
                    className={`rounded-lg px-3 py-2 text-sm ${
                      isResolved
                        ? "bg-[#F9FBF9] border border-[#D7DFD9]"
                        : "bg-[#FFF3D1]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <b>{c.who}</b> on {c.label}: {c.text}
                        {isResolved && c.resolutionNote && (
                          <p className="mt-1 text-xs text-[#155D27]">
                            <b>Resolution note:</b> {c.resolutionNote}
                          </p>
                        )}
                        <small className="block text-[#55615B] text-xs mt-0.5">
                          {c.at} · {isResolved ? "✓ Resolved" : "Open"}
                        </small>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => jumpToCommentTarget(c)}
                          className="text-xs font-bold text-[#0B3D17] underline cursor-pointer"
                        >
                          View
                        </button>
                        {c.id && (
                          <button
                            type="button"
                            onClick={() =>
                              isResolved
                                ? setReopenCommentTarget(c)
                                : setResolveCommentTarget(c)
                            }
                            className={`rounded px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                              isResolved
                                ? "border border-[#D7DFD9] bg-white text-[#55615B]"
                                : "bg-[#017F01] text-white"
                            }`}
                          >
                            {isResolved ? "Reopen" : "Resolve"}
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-[#55615B]">
              No questions yet. States ask from the help bar on any page.
            </p>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h3 className="text-lg font-bold text-[#0B3D17]">
              Version history by state
            </h3>
            {stateHistoryList.length > 1 && (
              <div className="flex items-center gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={expandAllHistories}
                  className="text-[#017F01] underline cursor-pointer"
                >
                  Expand all
                </button>
                <span className="text-[#D7DFD9]">|</span>
                <button
                  type="button"
                  onClick={collapseAllHistories}
                  className="text-[#55615B] underline cursor-pointer"
                >
                  Collapse all
                </button>
              </div>
            )}
          </div>

          {stateHistoryList.length > 1 && (
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Filter states in version history..."
              className="w-full mb-2.5 border border-[#D7DFD9] rounded-lg px-3 py-1.5 text-sm bg-white focus:border-[#017F01] focus:outline-none"
            />
          )}

          {stateHistoryList.length > 0 ? (
            <div className="space-y-2">
              {stateHistoryList.map((entry) => {
                const isExpanded = Boolean(expandedHistoryStates[entry.state]);
                const reversed = entry.items.slice().reverse();
                return (
                  <div
                    key={entry.state}
                    className="rounded-xl border border-[#D7DFD9] overflow-hidden bg-[#F3F8F2]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleHistoryState(entry.state)}
                      aria-expanded={isExpanded}
                      className="w-full flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-[#EAF3E8] transition cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#0B3D17]">
                          {isExpanded ? "▾" : "▸"}
                        </span>
                        <b className="text-sm text-[#0B3D17]">{entry.state}</b>
                        {entry.isSelected && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#FFF3D1] text-[#7a5a06]">
                            Selected
                          </span>
                        )}
                        <span
                          className={`inline-block text-[11px] font-bold rounded-full px-2 py-0.5 ${
                            chipCls[entry.status] || chipCls.draft
                          }`}
                        >
                          {stLabel[entry.status] || stLabel.draft}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#55615B]">
                        {entry.items.length}{" "}
                        {entry.items.length === 1 ? "event" : "events"}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[#D7DFD9] bg-white p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#55615B]">
                          <span>
                            Latest first ({entry.items.length} recorded)
                          </span>
                          {!entry.isSelected && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveState(entry.state);
                                goToPage("p1");
                              }}
                              className="font-bold text-[#017F01] underline cursor-pointer"
                            >
                              Open {entry.state} form
                            </button>
                          )}
                        </div>
                        {reversed.length > 0 ? (
                          <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
                            {reversed.map((h: any, idx: number) => (
                              <li
                                key={idx}
                                className="rounded-lg bg-[#F3F8F2] px-3 py-2 text-sm"
                              >
                                <b>{h.who}</b>: {h.what}
                                <small className="block text-[#55615B] text-xs mt-0.5">
                                  {h.at}
                                </small>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-[#55615B] italic">
                            No version events recorded yet for {entry.state}.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[#55615B]">
              No state version history matches this filter.
            </p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <button
          type="button"
          onClick={() => setDictionaryModalOpen(true)}
          className="min-h-[42px] rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC] cursor-pointer"
        >
          Open the data dictionary
        </button>
      </div>
    </div>
  );
}

export function CtaDraftsView() {
  const { sections, portalState } = useOfficialPortal();
  const approved =
    portalState.status === "approved" || portalState.status === "published";

  return (
    <div className="ngf-glass-panel rounded-2xl p-4 sm:p-8">
      <h2 className="text-2xl sm:text-[34px] font-bold text-[#017F01] mb-4">
        Summary of calls to action
      </h2>

      <div className="grid grid-cols-[auto_minmax(0,1fr)] sm:grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-1.5 bg-[#FFF3D1] rounded-2xl sm:rounded-[40px] p-2.5 sm:pr-5 mb-5">
        <span className="w-11 h-11 rounded-full bg-[#B8860B] grid place-items-center text-white text-lg font-bold shrink-0">
          💡
        </span>
        <b className="text-[#7a5a06] text-[17px]">How it works</b>
        <p className="col-span-full sm:col-span-1 m-0 text-[15px] text-[#3b3420]">
          The Health Team reviews and approves AI-drafted insights and calls to
          action from approved state submissions in the governor-facing style
          (&quot;The State Government should:&quot;).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {sections.map((s) => (
          <div
            key={s.id}
            className="border border-[#D7DFD9] rounded-xl p-4 space-y-2"
          >
            <h4 className="font-bold text-[#0B3D17] text-base">{s.name}</h4>
            <p className="text-sm text-[#55615B]">
              {approved
                ? "Ready for an AI draft."
                : "Available once the Commissioner approves the submission."}
            </p>
            <button
              type="button"
              disabled={!approved}
              onClick={() => toast(`Queued AI insight draft for ${s.name}.`)}
              className="rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-3 py-1.5 text-xs hover:bg-[#EEF6EC] disabled:text-[#9aa39e] disabled:ring-[#c8d0cb] disabled:cursor-not-allowed cursor-pointer"
            >
              Draft insight and calls to action
            </button>
          </div>
        ))}
      </div>

      <p className="text-sm text-[#55615B] mt-4">
        The calls to action are authored by NGF and are not part of the
        state&apos;s submission form.
      </p>
    </div>
  );
}

export function AdminConsoleView({ mode }: { mode: "admin" | "health-admin" }) {
  const { user, currentYear, goToPage } = useOfficialPortal();
  const isSuper = mode === "admin";

  return (
    <div className="ngf-glass-panel rounded-2xl p-4 sm:p-8">
      <span className="inline-block rounded-full bg-[#0B3D17] px-3 py-1 text-xs font-bold text-[#F6DE9C] mb-3">
        {isSuper ? "Super Admin Portal View" : "Health Admin Portal View"}
      </span>
      <h2 className="text-2xl sm:text-[34px] font-bold text-[#017F01] mb-3">
        {isSuper
          ? "System Administration"
          : "Health Desk Administrative Console"}
      </h2>
      <p className="text-sm text-[#55615B] max-w-2xl mb-5">
        Signed in as <b>{user?.username}</b> ({user?.roleLabel}). Inspect State
        Health Profile {currentYear} sections from the sidebar, review national
        submission progress, or launch the Analytics Dashboard.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => goToPage("dash")}
          className="min-h-[42px] rounded-[9px] bg-[#017F01] text-white font-bold px-4 py-2 text-sm hover:bg-[#016a01] cursor-pointer"
        >
          View Progress Dashboard
        </button>
        <Link
          href="/dashboard"
          className="min-h-[42px] inline-flex items-center rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC]"
        >
          Open Analytics Dashboard
        </Link>
        <button
          type="button"
          onClick={() => goToPage("users")}
          className="min-h-[42px] inline-flex items-center rounded-[9px] bg-[#017F01] text-white font-bold px-4 py-2 text-sm hover:bg-[#026A02]"
        >
          Manage Users &amp; Passwords
        </button>
        {isSuper ? (
          <Link
            href="/dashboard/register"
            className="min-h-[42px] inline-flex items-center rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC]"
          >
            Dashboard User Console
          </Link>
        ) : (
          <Link
            href="/dashboard/upload-data"
            className="min-h-[42px] inline-flex items-center rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC]"
          >
            Health Data Upload
          </Link>
        )}
      </div>
    </div>
  );
}
