"use client";

import React, { useMemo, useState } from "react";
import {
  FiCheckCircle,
  FiCornerUpLeft,
  FiExternalLink,
  FiMessageSquare,
  FiRefreshCw,
  FiRotateCcw,
  FiSearch,
} from "react-icons/fi";
import { SHP_STATES } from "../data/shpData";
import {
  COMMENT_RECIPIENT_LABELS,
  CommentRecipientRole,
  CommentStatus,
  formatRecipientLabels,
  getAllowedCommentRecipients,
  getCommentRecipients,
  resolveStakeholderGroup,
  ShpComment,
} from "../data/shpEngine";
import { useOfficialPortal } from "../context/OfficialPortalContext";
import { CommentRecipientPicker } from "./ShpFieldHelpers";

export default function ShpCommentsView() {
  const {
    user,
    isNational,
    currentYear,
    portalState,
    commentsLoading,
    openCommentsCount,
    resolvedCommentsCount,
    refreshComments,
    addComment,
    setResolveCommentTarget,
    setReopenCommentTarget,
    jumpToCommentTarget,
  } = useOfficialPortal();

  const [statusFilter, setStatusFilter] = useState<"all" | CommentStatus>("all");
  const [kindFilter, setKindFilter] = useState<"all" | "comment" | "question">(
    "all",
  );
  const [recipientFilter, setRecipientFilter] = useState<
    "all" | "mine" | CommentRecipientRole
  >("all");
  const [stateFilter, setStateFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [replyingToId, setReplyingToId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyKind, setReplyKind] = useState<"comment" | "question">("comment");
  const activeRole = user?.portalView || user?.role;
  const allowedRecipients = useMemo(
    () => getAllowedCommentRecipients(activeRole),
    [activeRole],
  );
  const [replyRecipients, setReplyRecipients] = useState<
    CommentRecipientRole[]
  >(allowedRecipients[0] ? [allowedRecipients[0]] : []);

  const myGroup = useMemo(
    () => resolveStakeholderGroup(user?.portalView || user?.role),
    [user?.portalView, user?.role],
  );

  const sentToMeCount = useMemo(
    () =>
      myGroup
        ? portalState.comments.filter((c) =>
            getCommentRecipients(c).includes(myGroup),
          ).length
        : 0,
    [portalState.comments, myGroup],
  );

  const filteredComments = useMemo(() => {
    const q = search.toLowerCase().trim();
    return portalState.comments.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (kindFilter !== "all" && c.kind !== kindFilter) return false;
      if (
        isNational &&
        stateFilter !== "all" &&
        (c.state || "").toLowerCase() !== stateFilter.toLowerCase()
      ) {
        return false;
      }
      const recipients = getCommentRecipients(c);
      if (recipientFilter === "mine") {
        if (!myGroup || !recipients.includes(myGroup)) return false;
      } else if (recipientFilter !== "all") {
        if (!recipients.includes(recipientFilter)) return false;
      }
      if (!q) return true;
      return (
        c.text.toLowerCase().includes(q) ||
        c.label.toLowerCase().includes(q) ||
        c.who.toLowerCase().includes(q) ||
        (c.state || "").toLowerCase().includes(q) ||
        (c.resolutionNote || "").toLowerCase().includes(q) ||
        formatRecipientLabels(c).toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q)
      );
    });
  }, [
    portalState.comments,
    statusFilter,
    kindFilter,
    isNational,
    stateFilter,
    recipientFilter,
    myGroup,
    search,
  ]);

  const handleAction = (comment: ShpComment) => {
    if (!comment.id) return;
    if (comment.status === "resolved") {
      setReopenCommentTarget(comment);
    } else {
      setResolveCommentTarget(comment);
    }
  };

  const openReply = (comment: ShpComment) => {
    if (!comment.id) return;
    if (replyingToId === comment.id) {
      setReplyingToId(null);
      return;
    }
    const senderGroup = resolveStakeholderGroup(comment.role);
    const defaultTarget =
      senderGroup && allowedRecipients.includes(senderGroup)
        ? [senderGroup]
        : allowedRecipients[0]
          ? [allowedRecipients[0]]
          : [];
    setReplyRecipients(defaultTarget);
    setReplyText("");
    setReplyKind("comment");
    setReplyingToId(comment.id);
  };

  const targetTypeLabel = (target: string) => {
    if (target.startsWith("f:")) return "Field";
    if (target.startsWith("p:")) return "Page";
    if (target.startsWith("s:")) return "Section";
    return "Item";
  };

  return (
    <div className="bg-white rounded-md p-4 sm:p-8 shadow-[0_8px_28px_rgba(11,61,23,0.07)] space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-[32px] font-bold text-[#017F01] leading-tight">
            Comments &amp; Resolutions
          </h2>
          <p className="text-sm text-[#55615B] mt-1">
            Review field, page, and section comments for State Health Profile{" "}
            {currentYear} (
            {user?.state === "All" ? "All states" : user?.state}). Mark items as
            resolved once addressed.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refreshComments()}
          disabled={commentsLoading}
          className="inline-flex items-center gap-1.5 rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-3.5 py-2 text-xs sm:text-sm hover:bg-[#EEF6EC] cursor-pointer"
        >
          <FiRefreshCw
            size={14}
            className={commentsLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#F3F8F2] rounded-xl p-3.5">
          <b className="block text-[28px] font-bold text-[#0B3D17]">
            {portalState.comments.length}
          </b>
          <span className="text-xs sm:text-sm text-[#55615B]">
            Total comments
          </span>
        </div>
        <div className="bg-[#FFF3D1] rounded-xl p-3.5">
          <b className="block text-[28px] font-bold text-[#7a5a06]">
            {openCommentsCount}
          </b>
          <span className="text-xs sm:text-sm text-[#7a5a06]">Open</span>
        </div>
        <div className="bg-[#E4F3E5] rounded-xl p-3.5">
          <b className="block text-[28px] font-bold text-[#155D27]">
            {resolvedCommentsCount}
          </b>
          <span className="text-xs sm:text-sm text-[#155D27]">Resolved</span>
        </div>
        <div className="bg-[#F3F8F2] rounded-xl p-3.5">
          <b className="block text-[28px] font-bold text-[#017F01]">
            {sentToMeCount}
          </b>
          <span className="text-xs sm:text-sm text-[#55615B]">
            Sent to {myGroup ? COMMENT_RECIPIENT_LABELS[myGroup] : "me"}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#D7DFD9] py-3">
        <div className="flex items-center gap-1.5 bg-[#F3F8F2] p-1 rounded-xl">
          {(
            [
              { id: "all", label: `All (${portalState.comments.length})` },
              { id: "open", label: `Open (${openCommentsCount})` },
              { id: "resolved", label: `Resolved (${resolvedCommentsCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-[#017F01] text-white"
                  : "text-[#0B3D17] hover:bg-white/70"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
          {isNational && (
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              aria-label="Filter by state"
              className="border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-2 text-xs font-semibold bg-white"
            >
              <option value="all">All states</option>
              {SHP_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}

          <select
            value={recipientFilter}
            onChange={(e) =>
              setRecipientFilter(
                e.target.value as "all" | "mine" | CommentRecipientRole,
              )
            }
            aria-label="Filter by recipient"
            className="border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-2 text-xs font-semibold bg-white"
          >
            <option value="all">All recipients</option>
            {myGroup && (
              <option value="mine">
                Sent to me ({COMMENT_RECIPIENT_LABELS[myGroup]})
              </option>
            )}
            <option value="officer">To: Officer (DHPRS)</option>
            <option value="mda">To: MDA Officer</option>
            <option value="commissioner">To: Commissioner</option>
            <option value="ngf">To: NGF</option>
          </select>

          <select
            value={kindFilter}
            onChange={(e) =>
              setKindFilter(
                e.target.value as "all" | "comment" | "question",
              )
            }
            aria-label="Filter by type"
            className="border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-2 text-xs font-semibold bg-white"
          >
            <option value="all">All types</option>
            <option value="comment">Comments only</option>
            <option value="question">Questions only</option>
          </select>

          <div className="relative flex-1 sm:w-64">
            <FiSearch
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#55615B]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search comment, field, author..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border-[1.5px] border-[#D7DFD9] focus:border-[#017F01] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Comments List */}
      {filteredComments.length === 0 ? (
        <div className="border-2 border-dashed border-[#D7DFD9] rounded-xl p-10 text-center text-[#55615B]">
          <FiMessageSquare className="mx-auto mb-2 text-[#9AA39E]" size={28} />
          <p className="font-semibold text-[#0B3D17]">
            {commentsLoading
              ? "Loading comments..."
              : "No comments match your filter."}
          </p>
          <p className="text-xs mt-1">
            Click the comment icon on any field or page to start a discussion.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredComments.map((c, idx) => {
            const isResolved = c.status === "resolved";
            const isReplying = Boolean(c.id && replyingToId === c.id);
            return (
              <li
                key={c.id ?? `${c.target}-${idx}`}
                className={`rounded-xl border p-4 transition ${
                  isResolved
                    ? "bg-[#F9FBF9] border-[#D7DFD9]"
                    : c.kind === "question"
                      ? "bg-[#FFF9E8] border-[#B8860B]/40"
                      : "bg-white border-[#D7DFD9] shadow-2xs"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                          isResolved
                            ? "bg-[#E4F3E5] text-[#155D27]"
                            : "bg-[#FBE6E3] text-[#C62828]"
                        }`}
                      >
                        {isResolved ? "✓ Resolved" : "Open"}
                      </span>

                      <span className="rounded-full bg-[#EEF6EC] text-[#0B3D17] px-2.5 py-0.5 font-semibold">
                        {targetTypeLabel(c.target)}: {c.label}
                      </span>

                      {c.state && (
                        <span className="rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 font-semibold">
                          {c.state}
                        </span>
                      )}

                      {getCommentRecipients(c).map((r) => (
                        <span
                          key={r}
                          className="rounded-full bg-[#E4F3E5] text-[#0B3D17] px-2.5 py-0.5 font-bold"
                        >
                          To: {COMMENT_RECIPIENT_LABELS[r]}
                        </span>
                      ))}

                      {c.kind === "question" && (
                        <span className="rounded-full bg-[#FFF3D1] text-[#7a5a06] px-2 py-0.5 font-bold">
                          {formatRecipientLabels(c)
                            ? `Question to ${formatRecipientLabels(c)}`
                            : "Question to NGF"}
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-[15px] leading-relaxed ${
                        isResolved ? "text-[#55615B]" : "text-[#1C2421]"
                      }`}
                    >
                      {c.text}
                    </p>

                    {isResolved && c.resolutionNote && (
                      <div className="rounded-lg bg-[#E4F3E5]/60 border border-[#155D27]/15 px-3 py-2 text-xs text-[#155D27]">
                        <b>Resolution note:</b> {c.resolutionNote}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#55615B]">
                      <span>
                        Posted by <b className="text-[#1C2421]">{c.who}</b>
                        {c.role ? ` (${c.role.toUpperCase()})` : ""} · {c.at}
                      </span>
                      {isResolved && c.resolvedBy && (
                        <span className="text-[#155D27] font-medium">
                          Resolved by <b>{c.resolvedBy}</b>
                          {c.resolvedAt ? ` · ${c.resolvedAt}` : ""}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => jumpToCommentTarget(c)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D7DFD9] bg-white px-2.5 py-1.5 text-xs font-bold text-[#0B3D17] hover:bg-[#F3F8F2] cursor-pointer"
                    >
                      <FiExternalLink size={13} />
                      View target
                    </button>

                    {c.id && (
                      <button
                        type="button"
                        onClick={() => openReply(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D7DFD9] bg-white px-2.5 py-1.5 text-xs font-bold text-[#017F01] hover:bg-[#EEF6EC] cursor-pointer"
                      >
                        <FiCornerUpLeft size={13} />
                        Reply
                      </button>
                    )}

                    {c.id && (
                      <button
                        type="button"
                        onClick={() => handleAction(c)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                          isResolved
                            ? "border border-[#D7DFD9] bg-white text-[#55615B] hover:bg-slate-50"
                            : "bg-[#017F01] text-white hover:bg-[#016a01]"
                        }`}
                      >
                        {isResolved ? (
                          <>
                            <FiRotateCcw size={13} />
                            Reopen
                          </>
                        ) : (
                          <>
                            <FiCheckCircle size={13} />
                            Mark Resolved
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {isReplying && (
                  <form
                    className="mt-3 pt-3 border-t border-[#D7DFD9] space-y-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!replyText.trim() || replyRecipients.length === 0) {
                        return;
                      }
                      await addComment(
                        c.target,
                        c.label,
                        replyText,
                        replyKind,
                        replyRecipients,
                      );
                      setReplyText("");
                      setReplyingToId(null);
                    }}
                  >
                    <textarea
                      rows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={`Write a reply about "${c.label}"...`}
                      className="w-full border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-1.5 text-sm resize-y focus:border-[#017F01] focus:outline-none bg-white"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CommentRecipientPicker
                        allowedRecipients={allowedRecipients}
                        selectedRecipients={replyRecipients}
                        onChange={setReplyRecipients}
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={replyKind}
                          onChange={(e) =>
                            setReplyKind(
                              e.target.value as "comment" | "question",
                            )
                          }
                          className="border-[1.5px] border-[#D7DFD9] rounded-lg px-2 py-1 text-xs bg-white"
                        >
                          <option value="comment">Comment</option>
                          <option value="question">Question</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setReplyingToId(null)}
                          className="rounded-lg border border-[#D7DFD9] bg-white px-2.5 py-1 text-xs font-bold text-[#55615B] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={
                            !replyText.trim() || replyRecipients.length === 0
                          }
                          className="rounded-lg bg-[#017F01] text-white px-3 py-1 text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          Send Reply
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
