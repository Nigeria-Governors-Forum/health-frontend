"use client";

import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiBookOpen,
  FiHelpCircle,
  FiMessageSquare,
  FiPhoneCall,
  FiSearch,
  FiVideo,
  FiX,
} from "react-icons/fi";
import { SHP_PARTNERS } from "../data/shpData";
import {
  COMMENT_RECIPIENT_LABELS,
  CommentRecipientRole,
  CommentStatus,
  formatRecipientLabels,
  getAllowedCommentRecipients,
  getCommentRecipients,
  resolveStakeholderGroup,
  TAG_LABELS,
} from "../data/shpEngine";
import { useOfficialPortal } from "../context/OfficialPortalContext";
import { CommentRecipientPicker } from "./ShpFieldHelpers";

export default function ShpOverlays() {
  const {
    user,
    activePage,
    sections,
    visibleSections,
    allPagesMap,
    fields,
    portalState,
    stateLgas,
    openCommentsCount,
    setFieldValue,
    addComment,
    toggleCommentStatus,
    resolveCommentTarget,
    setResolveCommentTarget,
    reopenCommentTarget,
    setReopenCommentTarget,
    handleNotificationClick,
    goToPage,
    commentsDrawer,
    setCommentsDrawer,
    lgaPickerFieldId,
    setLgaPickerFieldId,
    mdaModalOpen,
    setMdaModalOpen,
    addInvite,
    reopenMdaSections,
    notificationsModalOpen,
    setNotificationsModalOpen,
    myNotifications,
    markNotificationsRead,
    dictionaryModalOpen,
    setDictionaryModalOpen,
    contactModalOpen,
    setContactModalOpen,
    docPreviewName,
    setDocPreviewName,
    docPreview,
    closeDocumentPreview,
  } = useOfficialPortal();

  const [drawerText, setDrawerText] = useState("");
  const [drawerKind, setDrawerKind] = useState<"comment" | "question">(
    "comment",
  );
  const [helpOpen, setHelpOpen] = useState(false);
  const [drawerStatusFilter, setDrawerStatusFilter] = useState<
    "all" | CommentStatus
  >("all");
  const [drawerKindFilter, setDrawerKindFilter] = useState<
    "all" | "comment" | "question"
  >("all");
  const [drawerRecipientFilter, setDrawerRecipientFilter] = useState<
    "all" | "mine" | CommentRecipientRole
  >("all");
  const [drawerSearch, setDrawerSearch] = useState("");
  const activeRole = user?.portalView || user?.role;
  const allowedRecipients = useMemo(
    () => getAllowedCommentRecipients(activeRole),
    [activeRole],
  );
  const [drawerRecipients, setDrawerRecipients] = useState<
    CommentRecipientRole[]
  >(allowedRecipients[0] ? [allowedRecipients[0]] : []);

  useEffect(() => {
    const valid = drawerRecipients.filter((r) =>
      allowedRecipients.includes(r),
    );
    if (valid.length !== drawerRecipients.length) {
      setDrawerRecipients(
        valid.length > 0
          ? valid
          : allowedRecipients[0]
            ? [allowedRecipients[0]]
            : [],
      );
    } else if (valid.length === 0 && allowedRecipients[0]) {
      setDrawerRecipients([allowedRecipients[0]]);
    }
  }, [allowedRecipients, drawerRecipients]);

  // Resolve Confirmation Modal state
  const [resolutionNote, setResolutionNote] = useState("");
  const [resolveConfirmed, setResolveConfirmed] = useState(false);
  const [resolvingBusy, setResolvingBusy] = useState(false);

  useEffect(() => {
    setResolutionNote("");
    setResolveConfirmed(false);
  }, [resolveCommentTarget]);

  // LGA picker temp selection
  const [lgaSelection, setLgaSelection] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (lgaPickerFieldId) {
      const current = portalState.values[lgaPickerFieldId];
      setLgaSelection(new Set(Array.isArray(current) ? current : []));
    }
  }, [lgaPickerFieldId, portalState.values]);

  // MDA invite form state
  const [invName, setInvName] = useState("");
  const [invEmail, setInvEmail] = useState("");
  const [invMda, setInvMda] = useState("");
  const [invSections, setInvSections] = useState<string[]>([]);

  useEffect(() => {
    if (notificationsModalOpen) {
      markNotificationsRead();
    }
  }, [notificationsModalOpen, markNotificationsRead]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHelpOpen(false);
        setCommentsDrawer(null);
        setResolveCommentTarget(null);
        setReopenCommentTarget(null);
        setLgaPickerFieldId(null);
        setMdaModalOpen(false);
        setNotificationsModalOpen(false);
        setDictionaryModalOpen(false);
        setContactModalOpen(false);
        setDocPreviewName(null);
        closeDocumentPreview();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [
    setCommentsDrawer,
    setLgaPickerFieldId,
    setMdaModalOpen,
    setNotificationsModalOpen,
    setDictionaryModalOpen,
    setContactModalOpen,
    setDocPreviewName,
    closeDocumentPreview,
  ]);

  const activePageMeta = allPagesMap[activePage];
  const activeSectionName =
    visibleSections.find((s) => s.id === activePageMeta?.sec)?.name ||
    activePageMeta?.sec ||
    "Section";

  const pageOpenCommentsCount = activePageMeta
    ? portalState.comments.filter(
        (c) => c.target === `p:${activePage}` && c.status !== "resolved",
      ).length
    : 0;

  const myGroup = useMemo(
    () => resolveStakeholderGroup(activeRole),
    [activeRole],
  );

  const isAllDrawerMode = commentsDrawer?.target === "__all__";
  const drawerComments = useMemo(() => {
    if (!commentsDrawer) return [];
    return isAllDrawerMode
      ? portalState.comments
      : portalState.comments.filter((c) => c.target === commentsDrawer.target);
  }, [commentsDrawer, isAllDrawerMode, portalState.comments]);

  const filteredDrawerComments = useMemo(() => {
    const q = drawerSearch.trim().toLowerCase();
    return drawerComments.filter((c) => {
      if (drawerStatusFilter !== "all" && c.status !== drawerStatusFilter) {
        return false;
      }
      if (drawerKindFilter !== "all" && c.kind !== drawerKindFilter) {
        return false;
      }
      const recipients = getCommentRecipients(c);
      if (drawerRecipientFilter === "mine") {
        if (!myGroup || !recipients.includes(myGroup)) return false;
      } else if (drawerRecipientFilter !== "all") {
        if (!recipients.includes(drawerRecipientFilter)) return false;
      }
      if (!q) return true;
      return (
        c.text.toLowerCase().includes(q) ||
        c.label.toLowerCase().includes(q) ||
        c.who.toLowerCase().includes(q) ||
        (c.resolutionNote || "").toLowerCase().includes(q) ||
        formatRecipientLabels(c).toLowerCase().includes(q)
      );
    });
  }, [
    drawerComments,
    drawerStatusFilter,
    drawerKindFilter,
    drawerRecipientFilter,
    drawerSearch,
    myGroup,
  ]);

  const hasDrawerFilters =
    drawerStatusFilter !== "all" ||
    drawerKindFilter !== "all" ||
    drawerRecipientFilter !== "all" ||
    drawerSearch.trim() !== "";

  const resetDrawerFilters = () => {
    setDrawerStatusFilter("all");
    setDrawerKindFilter("all");
    setDrawerRecipientFilter("all");
    setDrawerSearch("");
  };
  const drawerKindLabel = commentsDrawer
    ? isAllDrawerMode
      ? "All"
      : commentsDrawer.target[0] === "f"
        ? "Field"
        : commentsDrawer.target[0] === "p"
          ? "Page"
          : "Section"
    : "";

  const isFinanceNoCommentTarget = (target: string) =>
    target === "p:p8" ||
    target === "p:p9" ||
    target.startsWith("f:fin_") ||
    target.startsWith("f:pg");
  const activePageAllowsComments =
    Boolean(activePageMeta) && activePage !== "p8" && activePage !== "p9";
  const drawerTargetDisabled = commentsDrawer
    ? isFinanceNoCommentTarget(commentsDrawer.target)
    : false;

  const toggleOfficeCommentsPane = () => {
    if (commentsDrawer) {
      setCommentsDrawer(null);
      return;
    }
    setHelpOpen(false);
    if (activePageMeta && activePageAllowsComments) {
      setCommentsDrawer({
        target: `p:${activePage}`,
        label: activePageMeta.title,
      });
    } else {
      setCommentsDrawer({
        target: "__all__",
        label: "All comments & questions",
      });
    }
  };

  const handleCopyDictCsv = () => {
    const rows = Object.values(fields);
    const lines = [
      "id,label,section,page,type,filled_by,required,definition_or_rule",
      ...rows.map((f) =>
        [
          f.id,
          f.label,
          sections.find((s) => s.id === f.sec)?.name || "",
          allPagesMap[f.page]?.title || "",
          f.type,
          TAG_LABELS[f.src],
          f.req ? "yes" : "no",
          f.tip || "",
        ]
          .map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`)
          .join(","),
      ),
    ].join("\n");
    navigator.clipboard?.writeText(lines).then(
      () => toast.success("Data dictionary copied as CSV."),
      () => toast.error("Copy was blocked by the browser."),
    );
  };

  return (
    <>
      {/* Datalist for partner autocomplete */}
      <datalist id="shp-partners-datalist">
        {SHP_PARTNERS.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>

      {/* Microsoft Office-style Right-Side Comments Edge Icon */}
      <button
        type="button"
        onClick={toggleOfficeCommentsPane}
        aria-label={commentsDrawer ? "Close comments panel" : "Open comments panel"}
        aria-expanded={Boolean(commentsDrawer)}
        title={commentsDrawer ? "Close comments" : "Comments"}
        className={`fixed top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-1 rounded-l-2xl border border-r-0 px-2.5 py-3 shadow-[0_12px_32px_-8px_rgba(11,61,23,0.28)] backdrop-blur-xl transition-all cursor-pointer ${
          commentsDrawer
            ? "right-[min(100vw,420px)] bg-[#0B3D17]/95 text-white border-[#0B3D17]"
            : "right-0 bg-white/82 text-[#0B3D17] border-white/80 hover:bg-white"
        }`}
      >
        <div className="relative">
          <FiMessageSquare size={18} />
          {(pageOpenCommentsCount > 0 || openCommentsCount > 0) && (
            <span className="absolute -top-2 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C62828] text-white text-[10px] font-bold grid place-items-center">
              {activePageMeta ? pageOpenCommentsCount || openCommentsCount : openCommentsCount}
            </span>
          )}
        </div>
        <span className="text-[11px] font-bold tracking-tight">
          {commentsDrawer ? "Close" : "Comments"}
        </span>
      </button>

      {/* Floating Help Popover Menu & Floating Help Icon */}
      {helpOpen && (
        <div
          role="dialog"
          aria-label="Help & Guides"
          className="fixed bottom-20 right-5 z-30 w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-white/80 bg-white/90 backdrop-blur-2xl p-4 shadow-[0_20px_50px_-12px_rgba(11,61,23,0.28)]"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#D7DFD9]">
            <div className="flex items-center gap-2">
              <FiHelpCircle className="text-[#017F01]" size={18} />
              <h3 className="text-sm font-bold text-[#0B3D17]">
                Help &amp; Guides
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              aria-label="Close help"
              className="w-7 h-7 rounded-full bg-[#EEF6EC] text-[#0B3D17] grid place-items-center hover:bg-[#dcecd9] cursor-pointer"
            >
              <FiX size={15} />
            </button>
          </div>

          <ul className="space-y-1.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false);
                  setDictionaryModalOpen(true);
                }}
                className="w-full flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-[#F3F8F2] transition cursor-pointer"
              >
                <FiBookOpen className="text-[#017F01] mt-0.5 shrink-0" size={16} />
                <div>
                  <div className="font-bold text-[#0B3D17]">Data dictionary</div>
                  <div className="text-xs text-[#55615B]">
                    Definitions, formulas &amp; validation rules
                  </div>
                </div>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false);
                  toast("Walkthrough video will be available in the launch guide.");
                }}
                className="w-full flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-[#F3F8F2] transition cursor-pointer"
              >
                <FiVideo className="text-[#017F01] mt-0.5 shrink-0" size={16} />
                <div>
                  <div className="font-bold text-[#0B3D17]">Walkthrough video</div>
                  <div className="text-xs text-[#55615B]">
                    Step-by-step portal guide
                  </div>
                </div>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false);
                  setContactModalOpen(true);
                }}
                className="w-full flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-[#F3F8F2] transition cursor-pointer"
              >
                <FiPhoneCall className="text-[#017F01] mt-0.5 shrink-0" size={16} />
                <div>
                  <div className="font-bold text-[#0B3D17]">Contact NGF</div>
                  <div className="text-xs text-[#55615B]">
                    Reach the NGF Health Team support desk
                  </div>
                </div>
              </button>
            </li>
            {activePageMeta && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    setCommentsDrawer({
                      target: `s:${activePageMeta.sec}`,
                      label: activeSectionName,
                    });
                  }}
                  className="w-full flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-[#F3F8F2] transition cursor-pointer"
                >
                  <FiMessageSquare className="text-[#017F01] mt-0.5 shrink-0" size={16} />
                  <div>
                    <div className="font-bold text-[#0B3D17]">Section comments</div>
                    <div className="text-xs text-[#55615B]">
                      Open comments for {activeSectionName}
                    </div>
                  </div>
                </button>
              </li>
            )}
            <li>
              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false);
                  goToPage("comments");
                }}
                className="w-full flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-[#F3F8F2] transition cursor-pointer"
              >
                <FiMessageSquare className="text-[#B8860B] mt-0.5 shrink-0" size={16} />
                <div>
                  <div className="font-bold text-[#0B3D17]">
                    All comments &amp; resolutions ({openCommentsCount} open)
                  </div>
                  <div className="text-xs text-[#55615B]">
                    View and resolve state-wide threads
                  </div>
                </div>
              </button>
            </li>
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={() => setHelpOpen((prev) => !prev)}
        aria-expanded={helpOpen}
        aria-label={helpOpen ? "Close help" : "Help"}
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0B3D17] to-[#017F01] hover:from-[#0E4F1E] hover:to-[#029402] text-white font-bold px-4 py-2.5 text-sm border border-white/25 shadow-[0_12px_28px_-6px_rgba(11,61,23,0.45)] backdrop-blur-md transition-all hover:scale-[1.03] cursor-pointer"
      >
        {helpOpen ? <FiX size={17} /> : <FiHelpCircle size={17} />}
        <span>{helpOpen ? "Close" : "Help"}</span>
      </button>

      {/* Slide-over Comments Drawer */}
      <aside
        aria-label="Comments"
        className={`fixed top-0 right-0 bottom-0 w-full max-w-[420px] bg-white/88 backdrop-blur-2xl border-l border-white/75 z-40 shadow-[-14px_0_40px_rgba(11,61,23,0.18)] p-5 overflow-y-auto transition-transform duration-250 ${
          commentsDrawer ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {commentsDrawer && (
          <>
            <div className="flex items-start justify-between gap-2.5 mb-3">
              <div>
                <small className="text-[#55615B] text-xs font-semibold">
                  {drawerKindLabel} comments
                </small>
                <h3 className="text-lg font-bold text-[#0B3D17]">
                  {commentsDrawer.label}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setCommentsDrawer(null)}
                className="w-10 h-10 rounded-full bg-[#EEF6EC] text-[#0B3D17] text-2xl leading-none flex-none cursor-pointer"
              >
                ×
              </button>
            </div>

            {activePageMeta && commentsDrawer.target[0] !== "f" && (
              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                {activePageAllowsComments && (
                  <button
                    type="button"
                    onClick={() =>
                      setCommentsDrawer({
                        target: `p:${activePage}`,
                        label: activePageMeta.title,
                      })
                    }
                    className={`rounded-full px-2.5 py-1 text-xs font-bold cursor-pointer ${
                      commentsDrawer.target === `p:${activePage}`
                        ? "bg-[#017F01] text-white"
                        : "bg-[#EEF6EC] text-[#0B3D17]"
                    }`}
                  >
                    This page
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setCommentsDrawer({
                      target: `s:${activePageMeta.sec}`,
                      label: activeSectionName,
                    })
                  }
                  className={`rounded-full px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    commentsDrawer.target === `s:${activePageMeta.sec}`
                      ? "bg-[#017F01] text-white"
                      : "bg-[#EEF6EC] text-[#0B3D17]"
                  }`}
                >
                  Section
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCommentsDrawer({
                      target: "__all__",
                      label: "All comments & questions",
                    })
                  }
                  className={`rounded-full px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    isAllDrawerMode
                      ? "bg-[#017F01] text-white"
                      : "bg-[#EEF6EC] text-[#0B3D17]"
                  }`}
                >
                  All ({portalState.comments.length})
                </button>
              </div>
            )}

            <div className="flex items-center justify-between mb-2.5">
              <button
                type="button"
                onClick={() => {
                  setCommentsDrawer(null);
                  goToPage("comments");
                }}
                className="text-xs font-bold text-[#017F01] underline underline-offset-2 cursor-pointer"
              >
                View all comments ({portalState.comments.length}) →
              </button>
              {hasDrawerFilters && (
                <button
                  type="button"
                  onClick={resetDrawerFilters}
                  className="text-xs font-bold text-[#C62828] underline cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Filters inside Slide-over Comments Panel */}
            <div className="rounded-xl bg-[#F3F8F2] border border-[#D7DFD9] p-2.5 mb-3 space-y-2">
              <div className="relative">
                <FiSearch
                  size={14}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#55615B]"
                />
                <input
                  type="text"
                  value={drawerSearch}
                  onChange={(e) => setDrawerSearch(e.target.value)}
                  placeholder="Search text, author, field..."
                  aria-label="Search comments"
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-[#D7DFD9] rounded-lg bg-white focus:border-[#017F01] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(["all", "open", "resolved"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setDrawerStatusFilter(st)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize cursor-pointer ${
                      drawerStatusFilter === st
                        ? "bg-[#0B3D17] text-white"
                        : "bg-white text-[#55615B] border border-[#D7DFD9]"
                    }`}
                  >
                    {st === "all"
                      ? `All (${drawerComments.length})`
                      : st === "open"
                        ? `Open (${drawerComments.filter((c) => c.status !== "resolved").length})`
                        : `Resolved (${drawerComments.filter((c) => c.status === "resolved").length})`}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={drawerKindFilter}
                  onChange={(e) =>
                    setDrawerKindFilter(
                      e.target.value as "all" | "comment" | "question",
                    )
                  }
                  aria-label="Filter by type"
                  className="border border-[#D7DFD9] rounded-lg px-2 py-1 text-xs bg-white focus:border-[#017F01] focus:outline-none"
                >
                  <option value="all">All types</option>
                  <option value="comment">Comments only</option>
                  <option value="question">Questions only</option>
                </select>
                <select
                  value={drawerRecipientFilter}
                  onChange={(e) =>
                    setDrawerRecipientFilter(
                      e.target.value as "all" | "mine" | CommentRecipientRole,
                    )
                  }
                  aria-label="Filter by recipient"
                  className="border border-[#D7DFD9] rounded-lg px-2 py-1 text-xs bg-white focus:border-[#017F01] focus:outline-none"
                >
                  <option value="all">All recipients</option>
                  {myGroup && <option value="mine">Sent to me</option>}
                  {(
                    Object.keys(
                      COMMENT_RECIPIENT_LABELS,
                    ) as CommentRecipientRole[]
                  ).map((r) => (
                    <option key={r} value={r}>
                      To: {COMMENT_RECIPIENT_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <ul className="space-y-2 mb-4">
              {filteredDrawerComments.length > 0 ? (
                filteredDrawerComments.map((c, i) => {
                  const isResolved = c.status === "resolved";
                  return (
                    <li
                      key={c.id ?? i}
                      className={`rounded-lg px-3 py-2 text-[15px] ${
                        isResolved
                          ? "bg-[#F9FBF9] border border-[#D7DFD9]"
                          : c.kind === "question"
                            ? "bg-[#FFF3D1]"
                            : "bg-[#F3F8F2]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <b>{c.who}</b>
                          <span
                            className={`inline-block text-[10px] font-bold rounded-full px-2 py-0.5 ml-1.5 ${
                              isResolved
                                ? "bg-[#E4F3E5] text-[#155D27]"
                                : "bg-[#FBE6E3] text-[#C62828]"
                            }`}
                          >
                            {isResolved ? "✓ Resolved" : "Open"}
                          </span>
                        </div>
                        {c.id && (
                          <button
                            type="button"
                            onClick={() =>
                              isResolved
                                ? setReopenCommentTarget(c)
                                : setResolveCommentTarget(c)
                            }
                            className={`rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                              isResolved
                                ? "border border-[#D7DFD9] bg-white text-[#55615B] hover:bg-slate-50"
                                : "bg-[#017F01] text-white hover:bg-[#016a01]"
                            }`}
                          >
                            {isResolved ? "Reopen" : "Mark Resolved"}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {getCommentRecipients(c).map((r) => (
                          <span
                            key={r}
                            className="inline-block text-[11px] font-bold rounded-full px-2 py-0.5 bg-[#EEF6EC] text-[#0B3D17]"
                          >
                            To: {COMMENT_RECIPIENT_LABELS[r]}
                          </span>
                        ))}
                        {c.kind === "question" && (
                          <span className="inline-block text-[11px] font-bold rounded-full px-2 py-0.5 bg-[#FFF3D1] text-[#7a5a06]">
                            {formatRecipientLabels(c)
                              ? `Question to ${formatRecipientLabels(c)}`
                              : "Question to NGF"}
                          </span>
                        )}
                      </div>
                      <p className="my-1">{c.text}</p>
                      {isResolved && c.resolutionNote && (
                        <p className="my-1 text-xs text-[#155D27] bg-[#E4F3E5]/60 rounded px-2 py-1">
                          <b>Resolution note:</b> {c.resolutionNote}
                        </p>
                      )}
                      <small className="block text-[#55615B] text-xs">
                        {c.at}
                        {isResolved && c.resolvedBy
                          ? ` · Resolved by ${c.resolvedBy}`
                          : ""}
                      </small>
                    </li>
                  );
                })
              ) : (
                <li className="rounded-lg bg-[#F3F8F2] px-3 py-2 text-sm text-[#55615B]">
                  {hasDrawerFilters
                    ? "No comments match the current filter."
                    : "No comments yet. Anyone on the form can comment, including on pre-filled figures."}
                </li>
              )}
            </ul>

            {!isAllDrawerMode && drawerTargetDisabled ? (
              <p className="rounded-lg bg-[#FFF3D1] px-3 py-2 text-xs font-semibold text-[#7a5a06]">
                Comments are not allowed on Health Finance and Spending by Programme pages.
              </p>
            ) : !isAllDrawerMode && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!drawerText.trim() || drawerRecipients.length === 0) return;
                  addComment(
                    commentsDrawer.target,
                    commentsDrawer.label,
                    drawerText,
                    drawerKind,
                    drawerRecipients,
                  );
                  setDrawerText("");
                }}
              >
                <textarea
                  rows={3}
                  value={drawerText}
                  onChange={(e) => setDrawerText(e.target.value)}
                  placeholder={`Write a ${drawerKind} to ${drawerRecipients.map((r) => COMMENT_RECIPIENT_LABELS[r]).join(" & ") || "recipient"}`}
                  aria-label="Comment"
                  className="w-full border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-2 text-base resize-y focus:border-[#017F01] focus:outline-none"
                />
                <div className="mt-2 space-y-2">
                  <CommentRecipientPicker
                    allowedRecipients={allowedRecipients}
                    selectedRecipients={drawerRecipients}
                    onChange={setDrawerRecipients}
                  />
                  <div className="flex items-center justify-end gap-2">
                    <select
                      value={drawerKind}
                      onChange={(e) =>
                        setDrawerKind(e.target.value as "comment" | "question")
                      }
                      aria-label="Comment type"
                      className="border-[1.5px] border-[#D7DFD9] rounded-lg px-2 py-1.5 text-sm bg-white"
                    >
                      <option value="comment">Comment</option>
                      <option value="question">Question</option>
                    </select>
                    <button
                      type="submit"
                      disabled={drawerRecipients.length === 0}
                      className="rounded-[9px] bg-[#017F01] text-white font-bold px-3 py-1.5 text-sm hover:bg-[#016a01] cursor-pointer disabled:opacity-50"
                    >
                      Post
                    </button>
                  </div>
                </div>
              </form>
            )}
          </>
        )}
      </aside>

      {/* LGA Picker Modal */}
      {lgaPickerFieldId && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/45 p-4"
          onClick={() => setLgaPickerFieldId(null)}
        >
          <div
            className="bg-white rounded-[14px] w-full max-w-[560px] max-h-[90vh] overflow-auto shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="LGAs covered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D7DFD9] sticky top-0 bg-white">
              <h3 className="text-lg font-bold text-[#0B3D17]">LGAs covered</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setLgaPickerFieldId(null)}
                className="w-10 h-10 rounded-full bg-[#EEF6EC] text-[#0B3D17] text-2xl leading-none cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="p-5">
              <label className="flex items-center gap-2.5 py-1.5 font-semibold text-sm cursor-pointer mb-2">
                <input
                  type="checkbox"
                  checked={stateLgas.length > 0 && lgaSelection.size === stateLgas.length}
                  onChange={(e) =>
                    setLgaSelection(
                      e.target.checked
                        ? new Set(stateLgas.map((l) => l.id))
                        : new Set(),
                    )
                  }
                  className="w-5 h-5 accent-[#017F01]"
                />
                <span>All {stateLgas.length} LGAs</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 my-2">
                {stateLgas.map((l) => (
                  <label
                    key={l.id}
                    className="flex items-center gap-2.5 py-1.5 px-1 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={lgaSelection.has(l.id)}
                      onChange={(e) => {
                        const next = new Set(lgaSelection);
                        if (e.target.checked) next.add(l.id);
                        else next.delete(l.id);
                        setLgaSelection(next);
                      }}
                      className="w-5 h-5 accent-[#017F01]"
                    />
                    <span>{l.name}</span>
                  </label>
                ))}
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setFieldValue(lgaPickerFieldId, Array.from(lgaSelection));
                    setLgaPickerFieldId(null);
                  }}
                  className="rounded-[9px] bg-[#017F01] text-white font-bold px-5 py-2.5 text-sm hover:bg-[#016a01] cursor-pointer"
                >
                  Save LGAs
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MDA Officers Modal */}
      {mdaModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/45 p-4"
          onClick={() => setMdaModalOpen(false)}
        >
          <div
            className="bg-white rounded-[14px] w-full max-w-[960px] max-h-[90vh] overflow-auto shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="MDA officers"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D7DFD9] sticky top-0 bg-white">
              <h3 className="text-lg font-bold text-[#0B3D17]">MDA officers</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setMdaModalOpen(false)}
                className="w-10 h-10 rounded-full bg-[#EEF6EC] text-[#0B3D17] text-2xl leading-none cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-[#1C2421]">
                Invite officers from other MDAs to fill specific sections. Each
                gets a guest login limited to those sections and returns them to
                you.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#0B3D17] text-white text-left">
                      <th className="py-2.5 px-3 rounded-tl-[10px]">Officer</th>
                      <th className="py-2.5 px-3">MDA</th>
                      <th className="py-2.5 px-3">Sections</th>
                      <th className="py-2.5 px-3 rounded-tr-[10px]">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portalState.invites.map((v, i) => (
                      <tr key={i} className="border-b border-dashed border-[#D7DFD9]">
                        <td className="py-2 px-3">
                          {v.name}
                          <br />
                          <small className="text-[#55615B]">{v.email}</small>
                        </td>
                        <td className="py-2 px-3">{v.mda}</td>
                        <td className="py-2 px-3">
                          {v.sections
                            .map(
                              (sid) =>
                                sections.find((s) => s.id === sid)?.name || sid,
                            )
                            .join(", ")}
                        </td>
                        <td className="py-2 px-3">
                          {i === 0 &&
                          v.sections.some((sid) => portalState.mdaDone[sid]) ? (
                            <>
                              Returned{" "}
                              <button
                                type="button"
                                onClick={reopenMdaSections}
                                className="text-[#017F01] font-semibold underline cursor-pointer ml-1"
                              >
                                Send back
                              </button>
                            </>
                          ) : (
                            `Invited ${v.at}`
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h4 className="font-bold text-[#0B3D17] mb-2">
                  Invite another officer
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    value={invName}
                    onChange={(e) => setInvName(e.target.value)}
                    placeholder="Officer's name"
                    className="border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-2 text-sm"
                  />
                  <input
                    value={invEmail}
                    onChange={(e) => setInvEmail(e.target.value)}
                    placeholder="Email"
                    className="border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-2 text-sm"
                  />
                  <input
                    value={invMda}
                    onChange={(e) => setInvMda(e.target.value)}
                    placeholder="MDA, e.g. State Health Insurance Agency"
                    className="border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 mt-3">
                  {sections.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-center gap-2 text-sm cursor-pointer py-1"
                    >
                      <input
                        type="checkbox"
                        checked={invSections.includes(s.id)}
                        onChange={(e) =>
                          setInvSections((prev) =>
                            e.target.checked
                              ? [...prev, s.id]
                              : prev.filter((x) => x !== s.id),
                          )
                        }
                        className="w-4 h-4 accent-[#017F01]"
                      />
                      <span>{s.name}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !invName.trim() ||
                        !invEmail.trim() ||
                        !invMda.trim() ||
                        invSections.length === 0
                      ) {
                        toast.error(
                          "Add a name, email, MDA and at least one section.",
                        );
                        return;
                      }
                      addInvite(
                        invName.trim(),
                        invEmail.trim(),
                        invMda.trim(),
                        invSections,
                      );
                      setInvName("");
                      setInvEmail("");
                      setInvMda("");
                      setInvSections([]);
                    }}
                    className="rounded-[9px] bg-[#017F01] text-white font-bold px-5 py-2.5 text-sm hover:bg-[#016a01] cursor-pointer"
                  >
                    Send invitation
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Modal */}
      {notificationsModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/45 p-4"
          onClick={() => setNotificationsModalOpen(false)}
        >
          <div
            className="bg-white rounded-[14px] w-full max-w-[520px] max-h-[90vh] overflow-auto shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Notifications"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D7DFD9]">
              <h3 className="text-lg font-bold text-[#0B3D17]">
                Notifications
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setNotificationsModalOpen(false)}
                className="w-10 h-10 rounded-full bg-[#EEF6EC] text-[#0B3D17] text-2xl leading-none cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="p-5">
              {myNotifications.length > 0 ? (
                <ul className="space-y-2">
                  {myNotifications.map((n, i) => (
                    <li key={n.id ?? i}>
                      <button
                        type="button"
                        onClick={() => handleNotificationClick(n)}
                        className="w-full text-left rounded-lg bg-[#F3F8F2] hover:bg-[#E4F3E5] px-3 py-2.5 text-sm transition cursor-pointer"
                      >
                        <span className="block text-[#1C2421]">{n.text}</span>
                        <small className="block text-[#55615B] text-xs mt-1">
                          {n.at}
                          {n.commentId ? " · Click to view comment →" : ""}
                        </small>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#55615B]">
                  No notifications for {user?.roleLabel}.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Data Dictionary Modal */}
      {dictionaryModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/45 p-4"
          onClick={() => setDictionaryModalOpen(false)}
        >
          <div
            className="bg-white rounded-[14px] w-full max-w-[960px] max-h-[90vh] overflow-auto shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Data dictionary"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D7DFD9] sticky top-0 bg-white">
              <h3 className="text-lg font-bold text-[#0B3D17]">
                Data dictionary
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setDictionaryModalOpen(false)}
                className="w-10 h-10 rounded-full bg-[#EEF6EC] text-[#0B3D17] text-2xl leading-none cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-[#55615B]">
                Every field in the form, generated from the portal definitions.
              </p>
              <button
                type="button"
                onClick={handleCopyDictCsv}
                className="rounded-[9px] bg-[#017F01] text-white font-bold px-3.5 py-2 text-xs hover:bg-[#016a01] cursor-pointer"
              >
                Copy as CSV
              </button>
              <div className="max-h-[55vh] overflow-auto border border-[#D7DFD9] rounded-lg">
                <table className="w-full text-[13px] border-collapse">
                  <thead className="sticky top-0 bg-[#0B3D17] text-white text-left">
                    <tr>
                      <th className="py-2 px-2.5">Field ID</th>
                      <th className="py-2 px-2.5">Label</th>
                      <th className="py-2 px-2.5">Page</th>
                      <th className="py-2 px-2.5">Type</th>
                      <th className="py-2 px-2.5">Filled by</th>
                      <th className="py-2 px-2.5">Required</th>
                      <th className="py-2 px-2.5">Definition or rule</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(fields).map((f) => (
                      <tr
                        key={f.id}
                        className="border-b border-dashed border-[#D7DFD9]"
                      >
                        <td className="py-1.5 px-2.5 font-mono text-xs">
                          {f.id}
                        </td>
                        <td className="py-1.5 px-2.5">{f.label}</td>
                        <td className="py-1.5 px-2.5">
                          {allPagesMap[f.page]?.title || ""}
                        </td>
                        <td className="py-1.5 px-2.5">{f.type}</td>
                        <td className="py-1.5 px-2.5">{TAG_LABELS[f.src]}</td>
                        <td className="py-1.5 px-2.5">
                          {f.req ? "Yes" : "No"}
                        </td>
                        <td className="py-1.5 px-2.5 text-[#55615B]">
                          {f.tip || ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contact NGF Modal */}
      {contactModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/45 p-4"
          onClick={() => setContactModalOpen(false)}
        >
          <div
            className="bg-white rounded-[14px] w-full max-w-[480px] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Contact NGF"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D7DFD9]">
              <h3 className="text-lg font-bold text-[#0B3D17]">Contact NGF</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setContactModalOpen(false)}
                className="w-10 h-10 rounded-full bg-[#EEF6EC] text-[#0B3D17] text-2xl leading-none cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="p-5 text-sm text-[#1C2421] space-y-2">
              <p className="font-bold">NGF Secretariat Health Team</p>
              <p>
                Email: Info@ngf.org.ng
                <br />
                Phone: +234 (0) 92920025 and +234 (0) 92920026
                <br />
                51, Lake Chad Crescent, Maitama, Abuja, Federal Capital
                Territory, Nigeria
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Validation Document Preview Modal */}
      {(docPreview || docPreviewName) && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/55 p-4"
          onClick={closeDocumentPreview}
        >
          <div
            className={`bg-white rounded-[14px] w-full shadow-2xl flex flex-col max-h-[90vh] ${
              docPreview ? "max-w-4xl" : "max-w-[460px]"
            }`}
            role="dialog"
            aria-modal="true"
            aria-label="Validation document"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-[#D7DFD9]">
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-[#0B3D17]">
                  Validation document
                </h3>
                <p className="text-xs text-[#55615B] truncate max-w-[520px]">
                  {docPreview?.name || docPreviewName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {docPreview?.blobUrl && (
                  <>
                    <a
                      href={docPreview.blobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-[9px] bg-[#017F01] text-white font-bold px-3 py-1.5 text-xs hover:bg-[#016a01]"
                    >
                      Open in new tab
                    </a>
                    <a
                      href={docPreview.blobUrl}
                      download={docPreview.name}
                      className="inline-flex items-center rounded-[9px] bg-[#EEF6EC] text-[#0B3D17] font-bold px-3 py-1.5 text-xs border border-[#CBE0CC] hover:bg-[#DFF0DF]"
                    >
                      Download
                    </a>
                  </>
                )}
                <button
                  type="button"
                  aria-label="Close"
                  onClick={closeDocumentPreview}
                  className="w-9 h-9 rounded-full bg-[#EEF6EC] text-[#0B3D17] text-2xl leading-none cursor-pointer"
                >
                  ×
                </button>
              </div>
            </div>
            <div className="p-5 text-sm overflow-auto flex-1">
              {docPreview ? (
                docPreview.loading ? (
                  <div className="py-16 flex flex-col items-center justify-center gap-2 text-[#55615B]">
                    <div className="w-7 h-7 rounded-full border-[3px] border-[#017F01]/25 border-t-[#017F01] animate-spin" />
                    <span className="font-medium">Loading document...</span>
                  </div>
                ) : docPreview.error ? (
                  <div className="rounded-lg bg-[#FFF7F6] border border-[#C62828]/30 p-4 text-[#C62828] font-medium">
                    {docPreview.error}
                  </div>
                ) : docPreview.blobUrl ? (
                  docPreview.contentType?.startsWith("image/") ? (
                    <img
                      src={docPreview.blobUrl}
                      alt={docPreview.name}
                      className="max-h-[72vh] mx-auto rounded-lg object-contain border border-[#D7DFD9]"
                    />
                  ) : docPreview.contentType?.includes("pdf") ||
                    docPreview.name.toLowerCase().endsWith(".pdf") ? (
                    <iframe
                      src={docPreview.blobUrl}
                      title={docPreview.name}
                      className="w-full h-[72vh] rounded-lg border border-[#D7DFD9]"
                    />
                  ) : (
                    <div className="py-10 text-center space-y-3">
                      <p className="font-bold text-[#0B3D17]">{docPreview.name}</p>
                      <p className="text-[#55615B]">
                        Inline preview is unavailable for this file format. Use the buttons above to open or download it.
                      </p>
                    </div>
                  )
                ) : null
              ) : (
                <div className="space-y-2">
                  <p className="font-bold text-[#0B3D17] break-all">{docPreviewName}</p>
                  <p className="text-[#55615B]">
                    Validation document reference recorded for this indicator.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Resolve Comment Confirmation Modal */}
      {resolveCommentTarget && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/50 p-4"
          onClick={() => !resolvingBusy && setResolveCommentTarget(null)}
        >
          <div
            className="bg-white rounded-[14px] w-full max-w-[520px] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Confirm comment resolution"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D7DFD9]">
              <h3 className="text-lg font-bold text-[#0B3D17]">
                Confirm &amp; Resolve Comment
              </h3>
              <button
                type="button"
                aria-label="Close"
                disabled={resolvingBusy}
                onClick={() => setResolveCommentTarget(null)}
                className="w-10 h-10 rounded-full bg-[#EEF6EC] text-[#0B3D17] text-2xl leading-none cursor-pointer"
              >
                ×
              </button>
            </div>
            <form
              className="p-5 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!resolveCommentTarget?.id || !resolveConfirmed) return;
                setResolvingBusy(true);
                try {
                  await toggleCommentStatus(
                    resolveCommentTarget.id,
                    "resolved",
                    resolutionNote,
                  );
                  setResolveCommentTarget(null);
                } finally {
                  setResolvingBusy(false);
                }
              }}
            >
              <div className="rounded-xl bg-[#F3F8F2] border border-[#D7DFD9] p-3.5 text-sm space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-bold text-[#0B3D17]">
                    {resolveCommentTarget.label}
                  </span>
                  {formatRecipientLabels(resolveCommentTarget) && (
                    <span className="rounded-full bg-[#E4F3E5] text-[#155D27] px-2 py-0.5 font-bold">
                      To: {formatRecipientLabels(resolveCommentTarget)}
                    </span>
                  )}
                </div>
                <p className="text-[#1C2421] leading-snug">
                  {resolveCommentTarget.text}
                </p>
                <small className="block text-xs text-[#55615B]">
                  Posted by {resolveCommentTarget.who} ·{" "}
                  {resolveCommentTarget.at}
                </small>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#0B3D17] mb-1">
                  Resolution comment / backing note
                </label>
                <textarea
                  rows={3}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Write a comment explaining how this issue was resolved (saved with the resolution)..."
                  className="w-full border-[1.5px] border-[#D7DFD9] rounded-lg px-3 py-2 text-sm resize-y focus:border-[#017F01] focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-lg bg-[#FFF9E8] border border-[#B8860B]/35 p-3 text-sm text-[#1C2421] cursor-pointer">
                <input
                  type="checkbox"
                  checked={resolveConfirmed}
                  onChange={(e) => setResolveConfirmed(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#017F01]"
                />
                <span>
                  <b>Confirm resolution:</b> I have verified this comment and
                  confirm marking it as resolved.
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={resolvingBusy}
                  onClick={() => setResolveCommentTarget(null)}
                  className="rounded-[9px] border border-[#D7DFD9] bg-white px-4 py-2 text-sm font-bold text-[#55615B] hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!resolveConfirmed || resolvingBusy}
                  className="rounded-[9px] bg-[#017F01] text-white font-bold px-4 py-2 text-sm hover:bg-[#016a01] cursor-pointer disabled:opacity-50"
                >
                  {resolvingBusy ? "Resolving..." : "Confirm & Mark Resolved"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reopen Comment Confirmation Modal */}
      {reopenCommentTarget && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E10]/50 p-4"
          onClick={() => !resolvingBusy && setReopenCommentTarget(null)}
        >
          <div
            className="bg-white rounded-[14px] w-full max-w-[460px] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Confirm reopen comment"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D7DFD9]">
              <h3 className="text-lg font-bold text-[#0B3D17]">
                Reopen Comment?
              </h3>
              <button
                type="button"
                aria-label="Close"
                disabled={resolvingBusy}
                onClick={() => setReopenCommentTarget(null)}
                className="w-10 h-10 rounded-full bg-[#EEF6EC] text-[#0B3D17] text-2xl leading-none cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-[#1C2421]">
                Are you sure you want to reopen the comment on{" "}
                <b>{reopenCommentTarget.label}</b>? Its status will return to{" "}
                <b>Open</b> and stakeholders will be notified.
              </p>
              <div className="rounded-lg bg-[#F3F8F2] p-3 text-xs text-[#55615B]">
                {reopenCommentTarget.text}
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={resolvingBusy}
                  onClick={() => setReopenCommentTarget(null)}
                  className="rounded-[9px] border border-[#D7DFD9] bg-white px-4 py-2 text-sm font-bold text-[#55615B] hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={resolvingBusy}
                  onClick={async () => {
                    if (!reopenCommentTarget.id) return;
                    setResolvingBusy(true);
                    try {
                      await toggleCommentStatus(reopenCommentTarget.id, "open");
                      setReopenCommentTarget(null);
                    } finally {
                      setResolvingBusy(false);
                    }
                  }}
                  className="rounded-[9px] bg-[#B8860B] text-white font-bold px-4 py-2 text-sm hover:opacity-95 cursor-pointer disabled:opacity-50"
                >
                  {resolvingBusy ? "Reopening..." : "Confirm Reopen"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
