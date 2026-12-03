"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { FiInfo, FiMessageSquare } from "react-icons/fi";
import { CHAR_LIMIT, SHP_INTERVENTIONS, SHP_LGAS } from "../data/shpData";
import {
  COMMENT_RECIPIENT_LABELS,
  CommentRecipientRole,
  FieldSource,
  fmt,
  formatRecipientLabels,
  formatShownValue,
  getAllowedCommentRecipients,
  getCommentRecipients,
  isNum,
  TAG_LABELS,
} from "../data/shpEngine";
import { useOfficialPortal } from "../context/OfficialPortalContext";

export function CommentRecipientPicker({
  allowedRecipients,
  selectedRecipients,
  onChange,
}: {
  allowedRecipients: CommentRecipientRole[];
  selectedRecipients: CommentRecipientRole[];
  onChange: (next: CommentRecipientRole[]) => void;
}) {
  const toggleRecipient = (r: CommentRecipientRole) => {
    if (selectedRecipients.includes(r)) {
      if (selectedRecipients.length === 1) return; // keep at least 1 selected
      onChange(selectedRecipients.filter((x) => x !== r));
    } else {
      onChange([...selectedRecipients, r]);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-bold text-[#55615B] mr-0.5">Send to:</span>
      {allowedRecipients.map((r) => {
        const checked = selectedRecipients.includes(r);
        return (
          <label
            key={r}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer select-none transition ${checked
              ? "border-[#017F01] bg-[#EEF6EC] text-[#0B3D17]"
              : "border-[#D7DFD9] bg-white text-[#55615B] hover:bg-[#F3F8F2]"
              }`}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => toggleRecipient(r)}
              className="w-3.5 h-3.5 accent-[#017F01]"
            />
            <span>{COMMENT_RECIPIENT_LABELS[r]}</span>
          </label>
        );
      })}
      {allowedRecipients.length > 1 &&
        selectedRecipients.length < allowedRecipients.length && (
          <button
            type="button"
            onClick={() => onChange([...allowedRecipients])}
            className="text-xs font-bold text-[#017F01] underline underline-offset-2 ml-1 cursor-pointer"
          >
            Select all
          </button>
        )}
    </div>
  );
}

export function TipButton({ text }: { text?: string }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  return (
    <span className="relative inline-flex items-center ml-1 align-middle">
      <button
        type="button"
        aria-label="Definition"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((o) => !o)}
        className="text-[#B8860B] p-0.5 rounded hover:bg-[#FFF3D1] cursor-pointer"
      >
        <FiInfo size={15} />
      </button>
      {open && (
        <span
          role="tooltip"
          className="fixed sm:absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-50 w-64 rounded-lg bg-[#0B3D17] px-3 py-2 text-xs font-normal text-white shadow-xl pointer-events-none leading-relaxed"
        >
          {text}
        </span>
      )}
    </span>
  );
}

export function SourceTag({ src }: { src: FieldSource }) {
  const cls =
    src === "ngf"
      ? "bg-[#EEF6EC] text-[#017F01]"
      : src === "state"
        ? "bg-[#FFF3D1] text-[#7a5a06]"
        : "bg-[#E9ECEB] text-[#3d4641]";
  return (
    <span
      className={`inline-block text-[12px] font-bold rounded-full px-2 py-0.5 mt-0.5 whitespace-nowrap ${cls}`}
    >
      {TAG_LABELS[src]}
    </span>
  );
}

export function CommentButton({
  target,
  label,
  preview = false,
}: {
  target: string;
  label?: string;
  preview?: boolean;
}) {
  const { portalState, setCommentsDrawer } = useOfficialPortal();
  if (preview) return null;
  const matching = portalState.comments.filter((c) => c.target === target);
  const openCount = matching.filter((c) => c.status !== "resolved").length;
  const totalCount = matching.length;

  return (
    <button
      type="button"
      title={
        totalCount > 0
          ? `${openCount} open, ${totalCount - openCount} resolved`
          : "Comments"
      }
      onClick={() => setCommentsDrawer({ target, label: label || target })}
      className={`inline-flex items-center gap-1 px-1.5 py-1.5 rounded-md min-w-[32px] min-h-[32px] text-xs font-bold transition cursor-pointer ${openCount > 0
        ? "text-[#7a5a06] bg-[#FFF3D1]"
        : totalCount > 0
          ? "text-[#017F01] bg-[#EEF6EC]"
          : "text-[#8b968f] hover:text-[#017F01] hover:bg-[#EEF6EC]"
        }`}
    >
      <FiMessageSquare size={15} />
      {totalCount > 0 && <span>{openCount > 0 ? openCount : "✓"}</span>}
    </button>
  );
}

export function FieldLabel({
  id,
  text,
}: {
  id: string;
  text?: string;
}) {
  const { fields } = useOfficialPortal();
  const f = fields[id];
  const display = text || f?.label || id;
  return (
    <span className="font-medium text-sm leading-snug text-[#1C2421]">
      {display}
      <TipButton text={f?.tip} />
    </span>
  );
}

export function ShpInput({
  id,
  cls = "",
  preview = false,
}: {
  id: string;
  cls?: string;
  preview?: boolean;
}) {
  const {
    portalState,
    previousBaseline,
    fields,
    checks,
    isEditable,
    isMissing,
    setFieldValue,
    setLgaPickerFieldId,
    setDocPreviewName,
    focusFieldId,
    setFocusFieldId,
    addComment,
    user,
  } = useOfficialPortal();

  const elRef = useRef<HTMLDivElement>(null);
  const f = fields[id];
  const v = portalState.values[id];
  const [focusedInt, setFocusedInt] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    if (focusFieldId === id && elRef.current) {
      elRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlighted(true);
      const timer = setTimeout(() => {
        setHighlighted(false);
        setFocusFieldId(null);
      }, 2400);
      return () => clearTimeout(timer);
    }
  }, [focusFieldId, id, setFocusFieldId]);

  if (!f) return null;

  const editable = isEditable(id, preview);
  const missing = isMissing(id);
  const hasCheckError = checks.E.some((e) => e.fid === id);
  const isInvalid = missing || hasCheckError;
  const ringCls = highlighted
    ? "ring-4 ring-[#F6DE9C] transition-shadow"
    : "";

  if (!editable) {
    if (f.type === "check") {
      return (
        <div ref={elRef} id={`f-${id}`} className={ringCls}>
          <span className="block mt-4 px-3.5 py-2.5 rounded-[10px] bg-[#EEF6EC] font-semibold text-[#0B3D17] text-sm">
            {v ? "✓ " : ""}
            {f.label}
            {v ? "" : " (not yet confirmed)"}
          </span>
        </div>
      );
    }
    if (f.type === "file") {
      return (
        <div ref={elRef} id={`f-${id}`} className={ringCls}>
          {v ? (
            <button
              type="button"
              onClick={() => setDocPreviewName(String(v))}
              className="bg-[#EEF6EC] text-[#017F01] rounded-md px-2.5 py-1 text-[13px] font-semibold text-left hover:underline cursor-pointer"
            >
              {String(v)}
            </button>
          ) : (
            <span className="text-[13px] text-[#55615B] italic">
              No document
            </span>
          )}
        </div>
      );
    }
    const textVal = formatShownValue(f, v);
    return (
      <div ref={elRef} id={`f-${id}`} className={ringCls}>
        <span
          className={`inline-block font-bold tabular-nums ${cls} ${textVal ? "" : "font-normal text-[#55615B] italic text-sm"
            } ${missing ? "border border-[#C62828] bg-[#FFF7F6] px-2 py-0.5 rounded" : ""}`}
        >
          {textVal || (f.src === "ngf" ? "Pending NGF pre-fill" : "Not entered")}
        </span>
      </div>
    );
  }

  const baseInputCls = `w-full border-[1.5px] rounded-lg px-2.5 py-2 bg-white text-base min-h-[42px] transition focus:border-[#017F01] focus:outline-none focus:ring-3 focus:ring-[#017F01]/15 ${isInvalid
    ? "border-[#C62828] bg-[#FFF7F6]"
    : "border-[#D7DFD9]"
    } ${ringCls}`;

  if (f.type === "int") {
    const shownText =
      focusedInt !== null ? focusedInt : fmt(v);
    const maxWardsForHtr = id.startsWith("lhtr_")
      ? portalState.values["lwd_" + id.slice(5)]
      : undefined;
    const minPrevPop =
      id === "tpop"
        ? previousBaseline?.tpop
        : id.startsWith("lpop_")
          ? previousBaseline?.lpop?.[id.slice(5)]
          : undefined;
    return (
      <div ref={elRef} id={`f-${id}`} className="min-w-0">
        <input
          type="text"
          size={1}
          inputMode="numeric"
          aria-label={f.label}
          placeholder={f.src === "ngf" ? "NGF" : "Enter"}
          value={shownText}
          onFocus={() => setFocusedInt(isNum(v) ? String(v) : "")}
          onBlur={() => {
            setFocusedInt(null);
            if (isNum(minPrevPop) && isNum(v) && v < minPrevPop) {
              toast.error(
                `${f.label} (${fmt(v)}) cannot be less than previous year (${previousBaseline?.year}: ${fmt(minPrevPop)}).`,
                { id: `min-prev-${id}` },
              );
            }
          }}
          onChange={(e) => {
            const clean = e.target.value.replace(/[^\d,]/g, "");
            const raw = clean.replace(/,/g, "");
            if (raw === "") {
              setFocusedInt("");
              setFieldValue(id, undefined);
              return;
            }
            const parsed = Number(raw);
            if (
              id.startsWith("lhtr_") &&
              isNum(maxWardsForHtr) &&
              parsed > maxWardsForHtr
            ) {
              toast.error(
                `Hard-to-reach wards cannot exceed wards in LGA (${maxWardsForHtr}).`,
                { id: `htr-cap-${id}` },
              );
              setFocusedInt(String(maxWardsForHtr));
              setFieldValue(id, maxWardsForHtr);
              return;
            }
            setFocusedInt(clean);
            setFieldValue(id, parsed);
          }}
          className={`${baseInputCls} min-w-0 text-right tabular-nums ${cls}`}
        />
      </div>
    );
  }

  if (f.type === "year") {
    return (
      <div ref={elRef} id={`f-${id}`}>
        <input
          type="text"
          inputMode="numeric"
          maxLength={4}
          placeholder="YYYY"
          aria-label={f.label}
          value={isNum(v) ? String(v) : ""}
          onChange={(e) => {
            const clean = e.target.value.replace(/\D/g, "");
            setFieldValue(id, clean === "" ? undefined : Number(clean));
          }}
          className={`${baseInputCls} text-right tabular-nums max-w-[100px]`}
        />
      </div>
    );
  }

  if (f.type === "text" || f.type === "partner") {
    return (
      <div ref={elRef} id={`f-${id}`}>
        <input
          type="text"
          aria-label={f.label}
          list={f.type === "partner" ? "shp-partners-datalist" : undefined}
          placeholder={
            f.type === "partner" ? "Choose or type a partner" : undefined
          }
          value={typeof v === "string" ? v : ""}
          onChange={(e) => setFieldValue(id, e.target.value)}
          className={baseInputCls}
        />
      </div>
    );
  }

  if (f.type === "long") {
    const str = typeof v === "string" ? v : "";
    const len = str.length;
    return (
      <div ref={elRef} id={`f-${id}`} className="flex flex-col gap-1">
        <textarea
          rows={4}
          aria-label={f.label}
          value={str}
          onChange={(e) => setFieldValue(id, e.target.value)}
          className={`${baseInputCls} min-h-[92px] leading-relaxed resize-y`}
        />
        <span
          className={`self-end text-xs font-semibold ${len > CHAR_LIMIT ? "text-[#C62828]" : "text-[#55615B]"
            }`}
        >
          {len} / {CHAR_LIMIT}
        </span>
      </div>
    );
  }

  if (f.type === "sel") {
    return (
      <div ref={elRef} id={`f-${id}`}>
        <select
          aria-label={f.label}
          value={typeof v === "string" ? v : ""}
          onChange={(e) => setFieldValue(id, e.target.value)}
          className={`${baseInputCls} min-w-[130px] cursor-pointer`}
        >
          <option value="">Select</option>
          {(f.opts || []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (f.type === "area") {
    return (
      <div ref={elRef} id={`f-${id}`}>
        <select
          aria-label={f.label}
          value={typeof v === "string" ? v : ""}
          onChange={(e) => setFieldValue(id, e.target.value)}
          className={`${baseInputCls} cursor-pointer`}
        >
          <option value="">Select an intervention area</option>
          {SHP_INTERVENTIONS.concat(["Other, specify"]).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (f.type === "check") {
    return (
      <div ref={elRef} id={`f-${id}`}>
        <label
          className={`flex gap-2.5 items-start p-3 rounded-[10px] border-[1.5px] mt-4 cursor-pointer ${missing
            ? "border-[#C62828] bg-[#FFF7F6]"
            : "border-[#D7DFD9] bg-white"
            } ${ringCls}`}
        >
          <input
            type="checkbox"
            checked={v === true}
            onChange={(e) => setFieldValue(id, e.target.checked)}
            className="w-5 h-5 accent-[#017F01] mt-0.5 flex-none cursor-pointer"
          />
          <span className="text-sm font-medium text-[#1C2421]">{f.label}</span>
        </label>
      </div>
    );
  }

  if (f.type === "file") {
    return (
      <div
        ref={elRef}
        id={`f-${id}`}
        className={`flex flex-wrap items-center gap-1.5 ${ringCls}`}
      >
        {v && (
          <button
            type="button"
            onClick={() => setDocPreviewName(String(v))}
            className="bg-[#EEF6EC] text-[#017F01] rounded-md px-2 py-1 text-[13px] font-semibold text-left hover:underline cursor-pointer"
          >
            {String(v)}
          </button>
        )}
        <label
          className={`inline-block border-[1.5px] border-dashed rounded-lg px-2.5 py-1.5 font-semibold text-sm cursor-pointer whitespace-nowrap ${missing
            ? "border-[#C62828] text-[#C62828] bg-[#FFF7F6]"
            : "border-[#017F01] text-[#017F01] hover:bg-[#EEF6EC]"
            }`}
        >
          {v ? "Replace" : "Upload document"}
          <input
            type="file"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setFieldValue(id, file.name);
                toast.success(`Attached ${file.name}`);
                void addComment;
                void user;
              }
            }}
          />
        </label>
      </div>
    );
  }

  if (f.type === "lgas") {
    const selectedCount = Array.isArray(v) ? v.length : 0;
    return (
      <div ref={elRef} id={`f-${id}`}>
        <button
          type="button"
          onClick={() => setLgaPickerFieldId(id)}
          className={`${baseInputCls} text-left whitespace-nowrap cursor-pointer font-medium hover:border-[#017F01]`}
        >
          {selectedCount} of {SHP_LGAS.length} LGAs
        </button>
      </div>
    );
  }

  return null;
}

export function CalcOutput({ text }: { text?: string }) {
  return (
    <b className="font-bold tabular-nums text-[#0B3D17]">{text || ""}</b>
  );
}

export function StatTile({
  id,
  icon,
  extra,
  preview = false,
}: {
  id: string;
  icon: React.ReactNode;
  extra?: React.ReactNode;
  preview?: boolean;
}) {
  const { fields, calc } = useOfficialPortal();
  const f = fields[id];
  if (!f) return null;

  const calcTextMap: Record<string, string> = {
    male: fmt(calc.male),
    female: fmt(calc.female),
    wcba: fmt(calc.wcba),
    preg: fmt(calc.preg),
    u1: fmt(calc.u1),
    u5: fmt(calc.u5),
    fac_tot:
      calc.fac_tot === null ? "Awaiting entries" : fmt(calc.fac_tot),
    fac_10k:
      calc.fac_tot === null
        ? "Awaiting entries"
        : calc.fac_10k === null
          ? "Needs total population"
          : fmt(calc.fac_10k),
    hw_tot:
      calc.hw_tot === null ? "Awaiting entries" : fmt(calc.hw_tot),
  };

  return (
    <div
      className={`flex flex-col gap-2.5 border-[1.5px] border-[#D7DFD9] rounded-xl p-3 ${f.src === "calc" ? "bg-[#F3F8F2]" : "bg-white"
        }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <span className="w-9 h-9 rounded-[10px] bg-[#EEF6EC] text-[#017F01] grid place-items-center shrink-0">
            {icon}
          </span>
          <div className="flex flex-col items-start min-w-0 capitalize">
            <FieldLabel id={id} />
            <SourceTag src={f.src} />
          </div>
        </div>
        {!preview && <
          div className="shrink-0">
          <CommentButton target={`f:${id}`} label={f.label} preview={preview} />
        </div>
        }
      </div>
      <div className="pl-[46px] min-w-0 text-left font-bold text-lg text-[#0B3D17] tabular-nums">
        {f.src === "calc" ? (
          <CalcOutput text={calcTextMap[id]} />
        ) : (
          <ShpInput id={id} preview={preview} />
        )}
        {extra}
      </div>
    </div>
  );
}

export function GuidanceBar({ text }: { text: string }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] sm:grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-1.5 bg-[#FFF3D1] rounded-2xl sm:rounded-[40px] p-2.5 sm:pr-5 mb-5">
      <span className="w-11 h-11 rounded-full bg-[#B8860B] grid place-items-center text-white text-lg font-bold shrink-0">
        💡
      </span>
      <b className="text-[#7a5a06] text-[17px]">Guidance</b>
      <p className="col-span-full sm:col-span-1 m-0 text-[15px] text-[#3b3420] leading-snug">
        {text}
      </p>
    </div>
  );
}

export function PageFrame({
  pid,
  guide,
  children,
  preview = false,
}: {
  pid: string;
  guide?: string;
  children: React.ReactNode;
  preview?: boolean;
}) {
  const { user, activeState, currentYear, allPagesMap } = useOfficialPortal();
  const page = allPagesMap[pid];
  const st = activeState ? `${activeState} State` : user?.state && user.state !== "All" ? `${user.state} State` : "State";

  return (
    <article
      className={`bg-white rounded-md p-4 sm:p-9 mb-5 ${preview
        ? "border border-[#D7DFD9]"
        : "shadow-[0_1px_2px_rgba(11,61,23,0.08),0_8px_28px_rgba(11,61,23,0.07)]"
        }`}
    >
      <header className="flex items-center gap-2.5 text-xs text-[#55615B] border-b-2 border-[#017F01] pb-2 mb-4">
        <Image
          src="/images/ngf-logo.png"
          alt="NGF"
          width={88}
          height={22}
          className="h-[22px] w-auto"
        />
        <span>
          {st} Health Profile {currentYear}
        </span>
      </header>

      <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
        <h2 className="text-2xl sm:text-[32px] font-bold text-[#017F01] tracking-tight leading-tight">
          {page?.title || pid}
        </h2>
        {page?.chip && (
          <span className="bg-[#017F01] text-white font-bold text-[15px] rounded-md px-2 py-0.5">
            {page.chip}
          </span>
        )}
      </div>

      {!preview && guide && <GuidanceBar text={guide} />}

      {children}

      <footer className="flex items-center justify-between gap-3 mt-6 text-xs text-[#55615B]">
        <span>Data source: {page?.src || ""}</span>

      </footer>
    </article>
  );
}

export function PageFooterNav({ pid }: { pid: string }) {
  const {
    user,
    visibleSections,
    allPagesMap,
    portalState,
    canEditSection,
    savePage,
    goToPage,
    addComment,
    setResolveCommentTarget,
    setReopenCommentTarget,
    setCommentsDrawer,
    setDictionaryModalOpen,
    setContactModalOpen,
  } = useOfficialPortal();

  const [commentText, setCommentText] = useState("");
  const [commentKind, setCommentKind] = useState<"comment" | "question">(
    "comment",
  );
  const role = user?.portalView || user?.role;
  const allowedRecipients = useMemo(
    () => getAllowedCommentRecipients(role),
    [role],
  );
  const [selectedRecipients, setSelectedRecipients] = useState<
    CommentRecipientRole[]
  >(allowedRecipients[0] ? [allowedRecipients[0]] : []);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const valid = selectedRecipients.filter((r) =>
      allowedRecipients.includes(r),
    );
    if (valid.length !== selectedRecipients.length) {
      setSelectedRecipients(
        valid.length > 0
          ? valid
          : allowedRecipients[0]
            ? [allowedRecipients[0]]
            : [],
      );
    } else if (valid.length === 0 && allowedRecipients[0]) {
      setSelectedRecipients([allowedRecipients[0]]);
    }
  }, [allowedRecipients, selectedRecipients]);

  const page = allPagesMap[pid];
  if (!page) return null;

  const list = visibleSections.flatMap((s) => s.pages);
  const idx = list.findIndex((p) => p.id === pid);
  const pageComments = portalState.comments.filter(
    (c) => c.target === "p:" + pid,
  );
  const ed = canEditSection(page.sec);
  const secName =
    visibleSections.find((s) => s.id === page.sec)?.name || page.sec;

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(
      "p:" + pid,
      page.title,
      commentText,
      commentKind,
      selectedRecipients,
    );
    setCommentText("");
  };

  return (
    <div className="space-y-4">
      <section className="bg-white rounded-md p-4 sm:p-5 border border-[#D7DFD9]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h3 className="text-base font-bold text-[#0B3D17]">
            Comments on this page
          </h3>
          <button
            type="button"
            onClick={() => goToPage("comments")}
            className="text-xs font-bold text-[#017F01] underline underline-offset-2 cursor-pointer"
          >
            View all comments ({portalState.comments.length})
          </button>
        </div>

        {pageComments.length > 0 ? (
          <ul className="space-y-2 mb-3">
            {pageComments.map((c, i) => {
              const isResolved = c.status === "resolved";
              return (
                <li
                  key={c.id ?? i}
                  className={`rounded-lg px-3 py-2 text-[15px] ${isResolved
                    ? "bg-[#F9FBF9] border border-[#D7DFD9]"
                    : c.kind === "question"
                      ? "bg-[#FFF3D1]"
                      : "bg-[#F3F8F2]"
                    }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <b>{c.who}</b>
                      <span
                        className={`inline-block text-[11px] font-bold rounded-full px-2 py-0.5 ml-1.5 ${isResolved
                          ? "bg-[#E4F3E5] text-[#155D27]"
                          : "bg-[#FBE6E3] text-[#C62828]"
                          }`}
                      >
                        {isResolved ? "✓ Resolved" : "Open"}
                      </span>
                      {getCommentRecipients(c).map((r) => (
                        <span
                          key={r}
                          className="inline-block text-[11px] font-bold rounded-full px-2 py-0.5 bg-[#EEF6EC] text-[#0B3D17] ml-1.5"
                        >
                          To: {COMMENT_RECIPIENT_LABELS[r]}
                        </span>
                      ))}
                      {c.kind === "question" && (
                        <span className="inline-block text-[11px] font-bold rounded-full px-2 py-0.5 bg-[#FFF3D1] text-[#7a5a06] border border-[#B8860B]/30 ml-1.5">
                          {formatRecipientLabels(c)
                            ? `Question to ${formatRecipientLabels(c)}`
                            : "Question to NGF"}
                        </span>
                      )}
                      : {c.text}
                      {isResolved && c.resolutionNote && (
                        <p className="mt-1 text-xs text-[#155D27] bg-[#E4F3E5]/60 rounded px-2 py-1">
                          <b>Resolution note:</b> {c.resolutionNote}
                        </p>
                      )}
                      <small className="block text-[#55615B] text-xs mt-0.5">
                        {c.at}
                        {isResolved && c.resolvedBy
                          ? ` · Resolved by ${c.resolvedBy}`
                          : ""}
                      </small>
                    </div>
                    {c.id && (
                      <button
                        type="button"
                        onClick={() =>
                          isResolved
                            ? setReopenCommentTarget(c)
                            : setResolveCommentTarget(c)
                        }
                        className={`rounded-md px-2.5 py-1 text-xs font-bold cursor-pointer shrink-0 ${isResolved
                          ? "border border-[#D7DFD9] bg-white text-[#55615B] hover:bg-slate-50"
                          : "bg-[#017F01] text-white hover:bg-[#016a01]"
                          }`}
                      >
                        {isResolved ? "Reopen" : "Mark Resolved"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-[#55615B] mb-2">No comments yet.</p>
        )}

        <form onSubmit={handleCommentSubmit}>
          <textarea
            ref={textareaRef}
            rows={2}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={`Add a ${commentKind} to ${selectedRecipients.map((r) => COMMENT_RECIPIENT_LABELS[r]).join(" & ") || "recipient"} on this page`}
            aria-label="Comment on this page"
            className="w-full border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-2 text-[15px] resize-y focus:border-[#017F01] focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
            <CommentRecipientPicker
              allowedRecipients={allowedRecipients}
              selectedRecipients={selectedRecipients}
              onChange={setSelectedRecipients}
            />
            <div className="flex items-center gap-2">
              <select
                value={commentKind}
                onChange={(e) =>
                  setCommentKind(e.target.value as "comment" | "question")
                }
                aria-label="Comment type"
                className="border-[1.5px] border-[#D7DFD9] rounded-lg px-2.5 py-1.5 text-sm bg-white"
              >
                <option value="comment">Comment</option>
                <option value="question">Question</option>
              </select>
              <button
                type="submit"
                disabled={selectedRecipients.length === 0}
                className="rounded-[9px] bg-[#017F01] text-white font-bold px-3 py-1.5 text-sm hover:bg-[#016a01] cursor-pointer disabled:opacity-50"
              >
                Post
              </button>
            </div>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm mt-3 pt-3 border-t border-[#D7DFD9]">
          <span className="text-[#55615B]">Help:</span>
          <button
            type="button"
            onClick={() => setDictionaryModalOpen(true)}
            className="text-[#017F01] font-semibold underline underline-offset-3 cursor-pointer"
          >
            Data dictionary
          </button>
          <button
            type="button"
            onClick={() =>
              toast("Walkthrough video will be available in the launch guide.")
            }
            className="text-[#017F01] font-semibold underline underline-offset-3 cursor-pointer"
          >
            Walkthrough video
          </button>
          <button
            type="button"
            onClick={() => setContactModalOpen(true)}
            className="text-[#017F01] font-semibold underline underline-offset-3 cursor-pointer"
          >
            Contact NGF
          </button>
          {allowedRecipients.includes("ngf") && (
            <button
              type="button"
              onClick={() => {
                setSelectedRecipients(["ngf"]);
                setCommentKind("question");
                textareaRef.current?.focus();
              }}
              className="text-[#017F01] font-semibold underline underline-offset-3 cursor-pointer"
            >
              Ask NGF a question
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setCommentsDrawer({ target: `s:${page.sec}`, label: secName })
            }
            className="text-[#017F01] font-semibold underline underline-offset-3 cursor-pointer"
          >
            Section comments
          </button>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {idx > 0 ? (
          <button
            type="button"
            onClick={() => goToPage(list[idx - 1].id)}
            className="min-h-[44px] rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC] cursor-pointer"
          >
            Previous
          </button>
        ) : (
          <span />
        )}

        <div className="flex flex-wrap items-center gap-2">
          {ed && (
            <button
              type="button"
              onClick={() => {
                savePage(pid);
                toast.success(
                  `Saved: ${page.title}. You can come back to it at any time.`,
                );
              }}
              className="min-h-[44px] rounded-[9px] bg-white text-[#017F01] ring-1 ring-inset ring-[#017F01] font-bold px-4 py-2 text-sm hover:bg-[#EEF6EC] cursor-pointer"
            >
              Save page
            </button>
          )}
          {idx >= 0 && idx < list.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                if (ed) {
                  savePage(pid);
                  toast.success(`Saved: ${page.title}`);
                }
                goToPage(list[idx + 1].id);
              }}
              className="min-h-[44px] rounded-[9px] bg-[#017F01] text-white font-bold px-5 py-2 text-sm hover:bg-[#016a01] cursor-pointer"
            >
              {ed ? "Save and continue" : "Next page"}
            </button>
          ) : role === "dhprs" ? (
            <button
              type="button"
              onClick={() => {
                if (ed) {
                  savePage(pid);
                  toast.success(`Saved: ${page.title}`);
                }
                goToPage("submit");
              }}
              className="min-h-[44px] rounded-[9px] bg-[#017F01] text-white font-bold px-5 py-2 text-sm hover:bg-[#016a01] cursor-pointer"
            >
              Save and preview
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
