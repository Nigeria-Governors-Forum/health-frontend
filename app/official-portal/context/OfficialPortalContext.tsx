"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Endpoints, httpClient } from "@/app/api-client/src";
import type { OfficialUser } from "@/app/official-login/page";
import {
  COMMENT_RECIPIENT_LABELS,
  CommentRecipientRole,
  CommentStatus,
  computeSectionProgress,
  ComputedShpValues,
  createInitialPortalState,
  FieldValue,
  formatRecipientLabels,
  getAllowedCommentRecipients,
  isFieldFilled,
  isFieldRequired,
  isNum,
  LgaListItem,
  PreviousPopulationBaseline,
  registerFlagshipFields,
  registerPartnerFields,
  resolveStakeholderGroup,
  resolveStateLgas,
  runShpChecks,
  ShpCheckIssue,
  ShpComment,
  ShpFieldDef,
  ShpNotification,
  ShpPortalState,
  stamp,
  SubmissionStatus,
} from "../data/shpEngine";

export type { SubmissionStatus };

export interface ShpPageDef {
  id: string;
  title: string;
  chip?: string;
  src: string;
  num: number;
  sec: string;
}

export interface ShpSectionDef {
  id: string;
  n: number;
  name: string;
  pages: ShpPageDef[];
}

export const SHP_PAGE_ROUTES: Record<string, string> = {
  p1: "/official-portal/demographics/state-overview",
  p2: "/official-portal/demographics/lga-population",
  p3: "/official-portal/health-capacity/facilities-distribution",
  p4: "/official-portal/health-capacity/facilities-by-lga",
  p5: "/official-portal/health-capacity/service-provision",
  p6: "/official-portal/health-capacity/human-resource",
  p7: "/official-portal/health-capacity/training-institutions",
  p8: "/official-portal/health-finance/budget",
  p9: "/official-portal/health-finance/spending-programmes",
  sc_hi: "/official-portal/scorecards/health-insurance",
  sc_nu: "/official-portal/scorecards/nutrition",
  sc_ds: "/official-portal/scorecards/drug-supply",
  sc_ph: "/official-portal/scorecards/phc-leadership",
  sc_hm: "/official-portal/scorecards/hmis",
  sc_hs: "/official-portal/scorecards/health-security",
  p16: "/official-portal/coverage/service-utilization",
  p17: "/official-portal/coverage/health-outcomes",
  p18: "/official-portal/innovations/flagship-projects",
  p19: "/official-portal/innovations/partners-mapping",
  submit: "/official-portal/submit",
  preview: "/official-portal/preview",
  review: "/official-portal/review",
  dash: "/official-portal/progress",
  cta: "/official-portal/calls-to-action",
  comments: "/official-portal/comments",
  admin: "/official-portal/admin",
  "health-admin": "/official-portal/health-admin",
  users: "/official-portal/users",
};

export function getPageRoute(pageId: string): string {
  return SHP_PAGE_ROUTES[pageId] || SHP_PAGE_ROUTES.p1;
}

export function getPageIdFromPathname(pathname: string): string | null {
  const clean = pathname.replace(/\/+$/, "");
  for (const [id, route] of Object.entries(SHP_PAGE_ROUTES)) {
    if (clean === route) return id;
  }
  return null;
}

export const SPECIAL_PAGE_TITLES: Record<string, string> = {
  submit: "Preview and submit",
  preview: "Preview the profile",
  review: "Commissioner review",
  dash: "Progress dashboard",
  cta: "Calls to action (AI drafts)",
  comments: "Comments & Resolutions",
  admin: "System administration",
  "health-admin": "Health Admin console",
  users: "User & Role Management",
};

export function buildShpSections(stateName: string): ShpSectionDef[] {
  const st = stateName && stateName !== "All" ? stateName : "State";
  const raw: Array<{
    id: string;
    n: number;
    name: string;
    pages: Array<{ id: string; title: string; chip?: string; src: string }>;
  }> = [
      {
        id: "dem",
        n: 1,
        name: "State demographics",
        pages: [
          {
            id: "p1",
            title: `Get to Know ${st} State`,
            chip: "1/2",
            src: "NGF (fixed values) and State Ministry of Health",
          },
          {
            id: "p2",
            title: "Population by Local Government Area",
            chip: "2/2",
            src: "State Ministry of Health; ward counts pre-filled by NGF",
          },
        ],
      },
      {
        id: "cap",
        n: 2,
        name: "Health system capacity",
        pages: [
          {
            id: "p3",
            title: "Health Facilities Distribution",
            chip: "1/3",
            src: "State Ministry of Health",
          },
          {
            id: "p4",
            title: "Health Facilities by Local Government Area",
            chip: "2/3",
            src: "State Ministry of Health",
          },
          {
            id: "p5",
            title: "Health Facilities by Service Provision",
            chip: "3/3",
            src: "State Ministry of Health",
          },
          {
            id: "p6",
            title: "Human Resource for Health",
            src: "State Ministry of Health",
          },
          {
            id: "p7",
            title: "Health Training Institutions",
            src: "Pre-filled by NGF; confirmed by the state",
          },
        ],
      },
      {
        id: "fin",
        n: 3,
        name: "Health financing",
        pages: [
          {
            id: "p8",
            title: "Health Finance",
            chip: "1/2",
            src: "State Budget Documents and Budget Implementation Report (BIR)",
          },
          {
            id: "p9",
            title: "Health Spending by Level of Care and Programme",
            chip: "2/2",
            src: "State Budget Documents and Budget Implementation Report (BIR)",
          },
        ],
      },
      {
        id: "sc",
        n: 4,
        name: "Scorecards",
        pages: [
          {
            id: "sc_hi",
            title: "Health Insurance",
            chip: "1/6",
            src: "State Ministry of Health",
          },
          {
            id: "sc_nu",
            title: "Nutrition",
            chip: "2/6",
            src: "State Committee on Food and Nutrition (SCFN)",
          },
          {
            id: "sc_ds",
            title: "Sustainable Drug Supply Scheme",
            chip: "3/6",
            src: "State Ministry of Health",
          },
          {
            id: "sc_ph",
            title: "Primary Health Care Leadership Challenge",
            chip: "4/6",
            src: "State Ministry of Health",
          },
          {
            id: "sc_hm",
            title: "Health Management Information System",
            chip: "5/6",
            src: "State Ministry of Health",
          },
          {
            id: "sc_hs",
            title: "Health Security",
            chip: "6/6",
            src: "State Ministry of Health",
          },
        ],
      },
      {
        id: "cov",
        n: 5,
        name: "Service coverage and health outcomes",
        pages: [
          {
            id: "p16",
            title: "Access and Service Utilisation",
            src: "Pre-filled by NGF from DHIS2; survey indicators under consideration",
          },
          {
            id: "p17",
            title: "Health Outcomes",
            src: "Pre-filled by NGF; survey indicators under consideration",
          },
        ],
      },
      {
        id: "inn",
        n: 6,
        name: "State innovations and partnership",
        pages: [
          {
            id: "p18",
            title: "Flagship Projects",
            src: "State Ministry of Health",
          },
          {
            id: "p19",
            title: "Partners Mapping",
            src: "State Ministry of Health; partner and intervention lists from NGF",
          },
        ],
      },
    ];

  let pageNo = 5;
  return raw.map((sec) => ({
    ...sec,
    pages: sec.pages.map((p) => ({
      ...p,
      sec: sec.id,
      num: ++pageNo,
    })),
  }));
}

interface OfficialPortalContextType {
  user: OfficialUser | null;
  loading: boolean;
  currentYear: number;
  isNational: boolean;
  activeState: string;
  setActiveState: (stateName: string) => void;
  stateSubmissions: any[];
  savingDraft: boolean;
  sections: ShpSectionDef[];
  visibleSections: ShpSectionDef[];
  allPagesMap: Record<string, ShpPageDef>;
  activePage: string;
  setActivePage: (pageId: string) => void;
  focusFieldId: string | null;
  setFocusFieldId: (fid: string | null) => void;
  goToPage: (pageId: string, fieldId?: string) => void;
  status: SubmissionStatus;
  locked: boolean;
  portalState: ShpPortalState;
  stateLgas: LgaListItem[];
  previousBaseline: PreviousPopulationBaseline | null;
  applyPreviousPopulationBaseline: () => void;
  fields: Record<string, ShpFieldDef>;
  calc: ComputedShpValues;
  checks: { E: ShpCheckIssue[]; W: ShpCheckIssue[] };
  overallProgress: number;
  sectionProgress: (secId: string) => number;
  canEditSection: (secId: string) => boolean;
  isEditable: (fieldId: string, preview?: boolean) => boolean;
  isMissing: (fieldId: string) => boolean;
  setFieldValue: (fieldId: string, val: FieldValue) => void;
  uploadDocument: (fieldId: string, file: File) => Promise<string>;
  savePage: (pageId: string) => void;
  addFlagshipRow: () => void;
  removeFlagshipRow: (k: string) => void;
  addPartnerRow: () => void;
  removePartnerRow: (k: string) => void;
  addComment: (
    target: string,
    label: string,
    text: string,
    kind: "comment" | "question",
    recipientRoles?: CommentRecipientRole[],
  ) => Promise<void>;
  toggleCommentStatus: (
    commentId: number,
    nextStatus: CommentStatus,
    resolutionNote?: string,
  ) => Promise<void>;
  resolveCommentTarget: ShpComment | null;
  setResolveCommentTarget: (comment: ShpComment | null) => void;
  reopenCommentTarget: ShpComment | null;
  setReopenCommentTarget: (comment: ShpComment | null) => void;
  refreshComments: (silent?: boolean) => Promise<void>;
  jumpToCommentTarget: (comment: ShpComment) => void;
  handleNotificationClick: (notification: ShpNotification) => void;
  commentsLoading: boolean;
  openCommentsCount: number;
  resolvedCommentsCount: number;
  fillSample: (scope: "page" | "all") => void;
  demoFillRemaining: () => void;
  submitToCommissioner: () => Promise<boolean>;
  approveSection: (secId: string) => void;
  returnSectionWithNote: (secId: string, note: string) => void;
  giveFinalApproval: () => void;
  reopenForm: () => void;
  publishToDashboard: (targetState?: string) => Promise<void>;
  mdaReturnSection: (secId: string) => void;
  mdaApproveSection: (secId?: string) => Promise<void>;
  mdaReturnToDhprs: (secId: string, note: string) => Promise<void>;
  reopenMdaSections: () => void;
  addInvite: (
    name: string,
    email: string,
    mda: string,
    sections: string[],
  ) => Promise<void>;
  unreadNotificationsCount: number;
  myNotifications: ShpPortalState["notifications"];
  markNotificationsRead: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  commentsDrawer: { target: string; label: string } | null;
  setCommentsDrawer: (
    target: { target: string; label: string } | null,
  ) => void;
  lgaPickerFieldId: string | null;
  setLgaPickerFieldId: (fieldId: string | null) => void;
  mdaModalOpen: boolean;
  setMdaModalOpen: (open: boolean) => void;
  notificationsModalOpen: boolean;
  setNotificationsModalOpen: (open: boolean) => void;
  dictionaryModalOpen: boolean;
  setDictionaryModalOpen: (open: boolean) => void;
  contactModalOpen: boolean;
  setContactModalOpen: (open: boolean) => void;
  docPreviewName: string | null;
  setDocPreviewName: (name: string | null) => void;
  docPreview: {
    name: string;
    url?: string | null;
    fieldId?: string | null;
    blobUrl?: string | null;
    contentType?: string | null;
    loading?: boolean;
    error?: string | null;
  } | null;
  openDocumentPreview: (opts: {
    name: string;
    url?: string | null;
    fieldId?: string | null;
  }) => Promise<void>;
  closeDocumentPreview: () => void;
  signOut: () => void;
}

const OfficialPortalContext = createContext<
  OfficialPortalContextType | undefined
>(undefined);

function getInitialPageForUser(
  user: OfficialUser,
  visibleSections: ShpSectionDef[],
): string {
  const role = user.portalView || user.role;
  if (role === "hch") return "review";
  if (role === "ngf") return "dash";
  if (role === "h-admin") return "health-admin";
  if (role === "s-admin") return "admin";
  return visibleSections[0]?.pages[0]?.id || "p1";
}

export function OfficialPortalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<OfficialUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [fallbackPage, setFallbackPage] = useState("p1");
  const activePage = useMemo(
    () => getPageIdFromPathname(pathname || "") ?? fallbackPage,
    [pathname, fallbackPage],
  );
  const setActivePage = useCallback(
    (pageId: string) => {
      setFallbackPage(pageId);
      router.push(getPageRoute(pageId));
    },
    [router],
  );
  const [focusFieldId, setFocusFieldId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Overlay modals/drawers
  const [commentsDrawer, setCommentsDrawer] = useState<{
    target: string;
    label: string;
  } | null>(null);
  const [resolveCommentTarget, setResolveCommentTarget] =
    useState<ShpComment | null>(null);
  const [reopenCommentTarget, setReopenCommentTarget] =
    useState<ShpComment | null>(null);
  const [backendNotifications, setBackendNotifications] = useState<
    ShpNotification[]
  >([]);
  const [ngfSelectedState, setNgfSelectedState] = useState<string>("Abia");
  const [stateSubmissions, setStateSubmissions] = useState<any[]>([]);
  const [savingDraft, setSavingDraft] = useState(false);
  const [lgaPickerFieldId, setLgaPickerFieldId] = useState<string | null>(null);
  const [mdaModalOpen, setMdaModalOpen] = useState(false);
  const [notificationsModalOpen, setNotificationsModalOpen] = useState(false);
  const [dictionaryModalOpen, setDictionaryModalOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [docPreviewName, setDocPreviewName] = useState<string | null>(null);
  const [docPreview, setDocPreview] = useState<{
    name: string;
    url?: string | null;
    fieldId?: string | null;
    blobUrl?: string | null;
    contentType?: string | null;
    loading?: boolean;
    error?: string | null;
  } | null>(null);

  const closeDocumentPreview = useCallback(() => {
    setDocPreview((prev) => {
      if (prev?.blobUrl) {
        URL.revokeObjectURL(prev.blobUrl);
      }
      return null;
    });
    setDocPreviewName(null);
  }, []);

  const openDocumentPreview = useCallback(
    async (opts: {
      name: string;
      url?: string | null;
      fieldId?: string | null;
    }) => {
      setDocPreview((prev) => {
        if (prev?.blobUrl) {
          URL.revokeObjectURL(prev.blobUrl);
        }
        return {
          name: opts.name,
          url: opts.url,
          fieldId: opts.fieldId,
          loading: true,
          error: null,
        };
      });
      try {
        const qs = new URLSearchParams({
          state: activeStateRef.current,
          year: String(currentYear),
          ...(opts.fieldId ? { fieldId: opts.fieldId } : {}),
          ...(opts.url ? { url: opts.url } : {}),
        });
        const res = await httpClient.getBlob(
          `${Endpoints.shpSubmissions.viewDocument}?${qs.toString()}`,
        );
        const blobUrl = URL.createObjectURL(res.blob);
        setDocPreview((prev) =>
          prev
            ? {
                ...prev,
                blobUrl,
                contentType: res.contentType,
                loading: false,
                error: null,
              }
            : null,
        );
      } catch (err: any) {
        setDocPreview((prev) =>
          prev
            ? {
                ...prev,
                loading: false,
                error: err?.message || "Unable to load document preview.",
              }
            : null,
        );
      }
    },
    [currentYear],
  );
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [previousBaseline, setPreviousBaseline] =
    useState<PreviousPopulationBaseline | null>(null);

  const userRole = user?.portalView || user?.role || "";
  const isNational = useMemo(
    () =>
      ["ngf", "h-admin", "s-admin", "admin", "administrator"].includes(
        userRole.trim().toLowerCase(),
      ),
    [userRole],
  );
  const activeState = useMemo(() => {
    if (isNational) return ngfSelectedState || "Abia";
    return user?.state && user.state !== "All" ? user.state : "Abia";
  }, [isNational, ngfSelectedState, user?.state]);

  const setActiveState = useCallback((stateName: string) => {
    if (stateName && stateName !== "All") {
      setNgfSelectedState(stateName);
    }
  }, []);

  const stateLgas = useMemo(
    () => resolveStateLgas(activeState, previousBaseline),
    [activeState, previousBaseline],
  );

  const initialBundle = useMemo(
    () => createInitialPortalState(activeState, currentYear),
    [activeState, currentYear],
  );

  const [portalState, setPortalState] = useState<ShpPortalState>(
    initialBundle.state,
  );
  const [fields, setFields] = useState<Record<string, ShpFieldDef>>(
    initialBundle.fields,
  );

  const lastResetKeyRef = useRef(`${activeState}|${currentYear}`);
  useEffect(() => {
    const nextKey = `${activeState}|${currentYear}`;
    if (lastResetKeyRef.current === nextKey) return;
    lastResetKeyRef.current = nextKey;
    setPortalState((prev) => ({
      ...initialBundle.state,
      comments: prev.comments,
    }));
    setFields(initialBundle.fields);
  }, [activeState, currentYear, initialBundle]);

  const portalStateRef = useRef(portalState);
  portalStateRef.current = portalState;
  const activePageRef = useRef(activePage);
  activePageRef.current = activePage;
  const activeStateRef = useRef(activeState);
  activeStateRef.current = activeState;
  const isDirtyRef = useRef(false);

  const mapBackendComment = useCallback((row: any): ShpComment => {
    const validRoles = ["officer", "mda", "commissioner", "ngf"];
    const normalizedRoles: CommentRecipientRole[] = Array.isArray(
      row.recipientRoles,
    )
      ? row.recipientRoles.filter((r: string): r is CommentRecipientRole =>
        validRoles.includes(r),
      )
      : [];
    const fallbackRole: CommentRecipientRole | null = validRoles.includes(
      row.recipientRole,
    )
      ? (row.recipientRole as CommentRecipientRole)
      : row.kind === "question"
        ? "ngf"
        : null;
    const finalRoles =
      normalizedRoles.length > 0
        ? normalizedRoles
        : fallbackRole
          ? [fallbackRole]
          : [];

    return {
      id: row.id,
      state: row.state,
      year: row.year,
      target: row.target,
      pageId: row.pageId,
      sectionId: row.sectionId,
      label: row.label,
      text: row.text,
      kind: row.kind === "question" ? "question" : "comment",
      recipientRole: finalRoles[0] ?? fallbackRole,
      recipientRoles: finalRoles,
      status: row.status === "resolved" ? "resolved" : "open",
      who: row.authorName || "User",
      at: row.createdAt
        ? new Date(row.createdAt).toLocaleString("en-GB", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
        : stamp(),
      role: row.authorRole || "",
      resolvedBy: row.resolvedBy ?? null,
      resolvedAt: row.resolvedAt
        ? new Date(row.resolvedAt).toLocaleString("en-GB", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
        : null,
      resolutionNote: row.resolutionNote ?? null,
    };
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const res = await httpClient.get<{ data: any[] }>(
        `${Endpoints.shpComments.notifications}?year=${currentYear}`,
      );
      if (Array.isArray(res?.data)) {
        setBackendNotifications(
          res.data.map((n) => ({
            id: n.id,
            to: n.recipientGroup || "",
            commentId: n.commentId ?? null,
            at: n.createdAt
              ? new Date(n.createdAt).toLocaleString("en-GB", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })
              : stamp(),
            text: n.text || "",
            read: Boolean(n.read),
          })),
        );
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  }, [currentYear]);

  const applyBackendSubmission = useCallback(
    (sub: any, baseStateName: string) => {
      if (!sub) return;
      const incomingBaseline =
        sub.previousBaseline && typeof sub.previousBaseline === "object"
          ? (sub.previousBaseline as PreviousPopulationBaseline)
          : null;
      const resolvedLgas = resolveStateLgas(baseStateName, incomingBaseline);
      const base = createInitialPortalState(
        baseStateName,
        currentYear,
        resolvedLgas,
      );
      const nextFields: Record<string, ShpFieldDef> = { ...base.fields };
      if (incomingBaseline?.scorecardPrev) {
        Object.entries(incomingBaseline.scorecardPrev).forEach(([scKey, prevColor]) => {
          const evKey = scKey.replace(/^sc_/, "ev_");
          if (nextFields[scKey]) {
            const isGreen = prevColor === "G";
            nextFields[scKey] = {
              ...nextFields[scKey],
              src: isGreen ? "ngf" : "state",
              last: prevColor === "G" ? "G" : prevColor === "R" ? "R" : undefined,
              tip: isGreen
                ? "Green and validated in the last edition, so NGF has pre-filled it with the evidence it holds. Comment if it has changed."
                : `Select the ${currentYear} status. Met needs a validation document before submission.`,
            };
          }
          if (nextFields[evKey]) {
            nextFields[evKey] = {
              ...nextFields[evKey],
              src: prevColor === "G" ? "ngf" : "state",
            };
          }
        });
      }
      const regExtra = (
        id: string,
        o: Omit<ShpFieldDef, "id" | "sec" | "src" | "req" | "type"> & {
          sec?: string;
          src?: any;
          req?: boolean;
          type?: any;
        },
      ) => {
        nextFields[id] = {
          id,
          type: o.type ?? "int",
          src: o.src ?? "state",
          req: o.req ?? false,
          sec: o.sec ?? "inn",
          ...o,
        };
      };

      const savedRows =
        sub.rows && (Array.isArray(sub.rows.fl) || Array.isArray(sub.rows.pr))
          ? {
            fl: Array.isArray(sub.rows.fl) ? sub.rows.fl : base.state.rows.fl,
            pr: Array.isArray(sub.rows.pr) ? sub.rows.pr : base.state.rows.pr,
          }
          : base.state.rows;

      savedRows.fl.forEach((r: any) => {
        if (!nextFields["fl_" + r.k + "_name"]) {
          registerFlagshipFields(regExtra, r.k, Boolean(r.ngf));
        }
      });
      savedRows.pr.forEach((r: any) => {
        if (!nextFields["pr_" + r.k + "_name"]) {
          registerPartnerFields(regExtra, r.k, Boolean(r.ngf));
        }
      });

      setPreviousBaseline(incomingBaseline);

      setFields(nextFields);
      setPortalState((prev) => {
        const mergedValues: Record<string, FieldValue> =
          sub.values && typeof sub.values === "object"
            ? { ...base.state.values, ...sub.values }
            : { ...prev.values };

        if (incomingBaseline) {
          if (
            !isNum(mergedValues.tpop) &&
            isNum(incomingBaseline.tpop)
          ) {
            mergedValues.tpop = incomingBaseline.tpop;
          }
          if (incomingBaseline.lpop && typeof incomingBaseline.lpop === "object") {
            Object.entries(incomingBaseline.lpop).forEach(([lgaId, pop]) => {
              const key = `lpop_${lgaId}`;
              if (!isNum(mergedValues[key]) && isNum(pop)) {
                mergedValues[key] = pop;
              }
            });
          }
        }

        return {
          ...prev,
          status: (sub.status as SubmissionStatus) || prev.status,
          values: mergedValues,
          documents:
            sub.documents && typeof sub.documents === "object"
              ? sub.documents
              : prev.documents,
          saved:
            sub.saved && typeof sub.saved === "object" ? sub.saved : prev.saved,
          approvals:
            sub.approvals && typeof sub.approvals === "object"
              ? sub.approvals
              : prev.approvals,
          mdaDone:
            sub.mdaDone && typeof sub.mdaDone === "object"
              ? sub.mdaDone
              : prev.mdaDone,
          rows: savedRows,
          seq:
            typeof sub.seq === "number" && sub.seq > base.state.seq
              ? sub.seq
              : base.state.seq,
          history:
            Array.isArray(sub.history) && sub.history.length > 0
              ? sub.history
              : prev.history,
        };
      });
      isDirtyRef.current = false;
    },
    [currentYear],
  );

  const refreshSubmission = useCallback(
    async (targetState?: string) => {
      const st = targetState || activeStateRef.current;
      try {
        const sub = await httpClient.get<any>(
          `${Endpoints.shpSubmissions.getOne}?state=${encodeURIComponent(st)}&year=${currentYear}`,
        );
        applyBackendSubmission(sub, st);
        const teamRes = await httpClient
          .get<{ team: any[] }>(
            `${Endpoints.users.officialTeam}?state=${encodeURIComponent(st)}`,
          )
          .catch(() => null);
        if (Array.isArray(teamRes?.team) && teamRes.team.length > 0) {
          const mdaMembers = teamRes.team
            .filter((u) => u.role === "mda")
            .map((u) => ({
              name: u.name,
              email: u.email,
              mda: u.mda,
              sections: u.sections?.length ? u.sections : ["cap"],
              at: u.at,
            }));
          if (mdaMembers.length > 0) {
            setPortalState((prev) => ({ ...prev, invites: mdaMembers }));
          }
        }
      } catch (err) {
        console.error("Failed to fetch submission state:", err);
      }
    },
    [currentYear, applyBackendSubmission],
  );

  const refreshAllSubmissions = useCallback(async () => {
    try {
      const res = await httpClient.get<{ data: any[] }>(
        `${Endpoints.shpSubmissions.all}?year=${currentYear}`,
      );
      if (Array.isArray(res?.data)) {
        setStateSubmissions(res.data);
      }
    } catch {
      // Ignore for restricted roles
    }
  }, [currentYear]);

  const refreshComments = useCallback(
    async (silent = false) => {
      try {
        if (!silent) setCommentsLoading(true);
        const [res] = await Promise.all([
          httpClient.get<{ data: any[] }>(
            `${Endpoints.shpComments.list}?year=${currentYear}`,
          ),
          refreshNotifications(),
        ]);
        if (Array.isArray(res?.data)) {
          const mapped = res.data.map(mapBackendComment);
          setPortalState((prev) => ({
            ...prev,
            comments: mapped,
          }));
        }
      } catch (err) {
        console.error("Failed to fetch SHP comments:", err);
      } finally {
        if (!silent) setCommentsLoading(false);
      }
    },
    [currentYear, mapBackendComment, refreshNotifications],
  );

  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      const token =
        typeof window !== "undefined"
          ? sessionStorage.getItem("token") || localStorage.getItem("token")
          : null;

      if (!token) {
        router.replace("/official-login");
        return;
      }

      if (!sessionStorage.getItem("token")) {
        sessionStorage.setItem("token", token);
      }

      try {
        const profile = await httpClient.get<OfficialUser>(
          Endpoints.auth.profile,
        );
        if (!active) return;
        setUser(profile);
        sessionStorage.setItem("user", JSON.stringify(profile));
        localStorage.setItem("user", JSON.stringify(profile));

        const initialStateName =
          profile.state && profile.state !== "All" ? profile.state : "Abia";
        const allSecs = buildShpSections(initialStateName);
        const role = profile.portalView || profile.role;
        const vis =
          role === "mda"
            ? allSecs.filter((s) =>
              (profile.assignedSections?.length
                ? profile.assignedSections
                : ["cap"]
              ).includes(s.id),
            )
            : allSecs;
        const initialPid = getInitialPageForUser(profile, vis);
        setFallbackPage(initialPid);
        void refreshComments();
        void refreshSubmission(initialStateName);
        if (["ngf", "h-admin", "s-admin", "admin", "administrator"].includes(role)) {
          void refreshAllSubmissions();
        }
        if (pathname?.replace(/\/+$/, "") === "/official-portal") {
          router.replace(getPageRoute(initialPid));
        }
      } catch (err) {
        console.error("Failed to verify official session:", err);
        if (!active) return;
        sessionStorage.clear();
        localStorage.clear();
        toast.error("Your session expired. Please sign in again.");
        router.replace("/official-login");
      } finally {
        if (active) setLoading(false);
      }
    };

    verifySession();
    return () => {
      active = false;
    };
  }, [router, refreshComments, refreshSubmission, refreshAllSubmissions]);

  // Reload persisted submission whenever NGF switches activeState
  useEffect(() => {
    if (!user || !isNational) return;
    void refreshSubmission(activeState);
  }, [user, isNational, activeState, refreshSubmission]);

  // Auto-refresh notifications & comments on window focus / every 30s
  useEffect(() => {
    if (!user) return;
    const onFocus = () => {
      void refreshComments(true);
    };
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(() => {
      void refreshComments(true);
    }, 30000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [user, refreshComments]);

  const sections = useMemo(
    () => buildShpSections(activeState),
    [activeState],
  );

  const allPagesMap = useMemo(() => {
    const map: Record<string, ShpPageDef> = {};
    sections.forEach((s) => s.pages.forEach((p) => (map[p.id] = p)));
    return map;
  }, [sections]);

  const mdaSectionsList = useMemo(() => {
    if (user?.assignedSections && user.assignedSections.length > 0) {
      return user.assignedSections;
    }
    return portalState.invites[0]?.sections || ["cap"];
  }, [user?.assignedSections, portalState.invites]);

  const visibleSections = useMemo(() => {
    if (!user) return [];
    const role = user.portalView || user.role;
    if (role === "mda") {
      return sections.filter((s) => mdaSectionsList.includes(s.id));
    }
    return sections;
  }, [sections, user, mdaSectionsList]);

  const locked =
    portalState.status === "mda_review" ||
    portalState.status === "submitted" ||
    portalState.status === "approved" ||
    portalState.status === "published";

  const role = user?.portalView || user?.role || "";

  const canEditSection = useCallback(
    (secId: string): boolean => {
      if (
        portalState.status === "submitted" ||
        portalState.status === "approved" ||
        portalState.status === "published"
      ) {
        return false;
      }
      if (role === "dhprs") {
        return portalState.status !== "mda_review";
      }
      if (role === "mda") {
        return mdaSectionsList.includes(secId) && !portalState.mdaDone[secId];
      }
      return false;
    },
    [portalState.status, role, mdaSectionsList, portalState.mdaDone],
  );

  const isEditable = useCallback(
    (fieldId: string, preview = false): boolean => {
      const f = fields[fieldId];
      if (!f || f.src === "calc" || preview) return false;
      if (f.src === "ngf" && !f.demoEdit) return false;
      return canEditSection(f.sec);
    },
    [fields, canEditSection],
  );

  const isMissing = useCallback(
    (fieldId: string): boolean => {
      const f = fields[fieldId];
      if (!portalState.showMissing || !f) return false;
      return (
        isFieldRequired(f, portalState.values) &&
        !isFieldFilled(f, portalState.values[fieldId])
      );
    },
    [fields, portalState.showMissing, portalState.values],
  );

  const checksResult = useMemo(
    () => runShpChecks(portalState, fields, sections, previousBaseline, stateLgas),
    [portalState, fields, sections, previousBaseline, stateLgas],
  );

  const sectionProgress = useCallback(
    (secId: string): number => {
      const sec = sections.find((s) => s.id === secId);
      if (!sec) return 0;
      return computeSectionProgress(sec, fields, portalState.values);
    },
    [sections, fields, portalState.values],
  );

  const overallProgress = useMemo(() => {
    const targetSecs = role === "mda" ? visibleSections : sections;
    if (targetSecs.length === 0) return 0;
    const total = targetSecs.reduce(
      (sum, s) => sum + computeSectionProgress(s, fields, portalState.values),
      0,
    );
    return Math.round(total / targetSecs.length);
  }, [role, visibleSections, sections, fields, portalState.values]);

  const actorLabel = useCallback(() => {
    if (!user) return "User";
    if (role === "mda") return `${user.username} (MDA)`;
    return user.username || user.role.toUpperCase();
  }, [user, role]);

  const setFieldValue = useCallback((fieldId: string, val: FieldValue) => {
    isDirtyRef.current = true;
    setPortalState((prev) => ({
      ...prev,
      values: { ...prev.values, [fieldId]: val },
    }));
  }, []);

  const applyPreviousPopulationBaseline = useCallback(() => {
    if (!previousBaseline) return;
    isDirtyRef.current = true;
    setPortalState((prev) => {
      const nextValues = { ...prev.values };
      if (isNum(previousBaseline.tpop)) {
        nextValues.tpop = previousBaseline.tpop;
      }
      if (previousBaseline.lpop) {
        Object.entries(previousBaseline.lpop).forEach(([lgaId, pop]) => {
          if (isNum(pop)) {
            nextValues[`lpop_${lgaId}`] = pop;
          }
        });
      }
      return { ...prev, values: nextValues };
    });
    toast.success(`Pre-filled population from ${previousBaseline.year} baseline.`);
  }, [previousBaseline]);

  const persistDraft = useCallback(
    async (pageId?: string, pageTitle?: string) => {
      const roleVal = (user?.portalView || user?.role || "").toLowerCase();
      if (roleVal !== "dhprs" && roleVal !== "mda") return;
      const curState = portalStateRef.current;
      if (
        curState.status === "submitted" ||
        curState.status === "approved" ||
        curState.status === "published" ||
        (curState.status === "mda_review" && roleVal !== "mda")
      ) {
        return;
      }
      const st = activeStateRef.current;
      setSavingDraft(true);
      try {
        await httpClient.patch(Endpoints.shpSubmissions.saveDraft, {
          state: st,
          year: currentYear,
          pageId,
          pageTitle,
          values: curState.values,
          saved: curState.saved,
          rows: curState.rows,
          seq: curState.seq,
        });
        isDirtyRef.current = false;
      } catch (err) {
        console.error("Failed to persist draft:", err);
      } finally {
        setSavingDraft(false);
      }
    },
    [user?.portalView, user?.role, currentYear],
  );

  const syncPageEndpoints = useCallback(
    (targetPageId: string) => {
      const st = activeStateRef.current;
      const encState = encodeURIComponent(st);
      const refYear = currentYear - 1;
      const silentGet = (path: string) =>
        httpClient.get(path).catch(() => null);

      const pageEndpointMap: Record<string, string> = {
        p1: `${Endpoints.demography.summary}/${encState}/${refYear}`,
        p2: `${Endpoints.demography.summary}/${encState}/${refYear}`,
        p3: `${Endpoints.healthFacilities.summary}/${encState}/${refYear}`,
        p4: `${Endpoints.healthFacilities.summary}/${encState}/${refYear}`,
        p5: `${Endpoints.healthFacilities.summary}/${encState}/${refYear}`,
        p6: `${Endpoints.humanResource.summary}/${encState}/${refYear}`,
        p7: `${Endpoints.humanResource.summary}/${encState}/${refYear}`,
        p8: `${Endpoints.healthFinance.summary}/${encState}/${refYear}`,
        p9: `${Endpoints.healthFinance.summary}/${encState}/${refYear}`,
        sc_hi: `${Endpoints.healthInsurance.summary}/${encState}/${refYear}`,
        sc_nu: `${Endpoints.scorecard.summary}/${encState}/${refYear}/Nutrition`,
        sc_ds: `${Endpoints.scorecard.summary}/${encState}/${refYear}/Sustainable Drug Supply`,
        sc_ph: `${Endpoints.scorecard.summary}/${encState}/${refYear}/PHC Leadership`,
        sc_hm: `${Endpoints.scorecard.summary}/${encState}/${refYear}/HMIS`,
        sc_hs: `${Endpoints.threatAssessment.byState(encState)}`,
        p16: `${Endpoints.serviceCoverage.summary}/${encState}/${refYear}`,
        p17: `${Endpoints.healthOutcomes.summary}/${encState}/${refYear}`,
        p18: `${Endpoints.dashboard.flagship}/${encState}/${refYear}`,
        p19: `${Endpoints.partnersMapping.summary}/${encState}/${refYear}`,
      };

      const calls: Promise<unknown>[] = [refreshComments()];

      if (pageEndpointMap[targetPageId]) {
        calls.push(silentGet(pageEndpointMap[targetPageId]));
      }
      if (targetPageId === "dash") {
        calls.push(refreshAllSubmissions());
      } else if (
        targetPageId === "submit" ||
        targetPageId === "preview" ||
        targetPageId === "review"
      ) {
        calls.push(refreshSubmission(st));
      }

      void Promise.allSettled(calls);
    },
    [currentYear, refreshComments, refreshAllSubmissions, refreshSubmission],
  );

  const savePage = useCallback(
    (pageId: string) => {
      const pageTitle = allPagesMap[pageId]?.title || pageId;
      const now = stamp();
      setPortalState((prev) => ({
        ...prev,
        saved: { ...prev.saved, [pageId]: now },
        history: [
          ...prev.history,
          { at: now, who: actorLabel(), what: `Saved ${pageTitle}` },
        ],
      }));
      void persistDraft(pageId, pageTitle);
    },
    [allPagesMap, actorLabel, persistDraft],
  );

  const goToPage = useCallback(
    (pageId: string, fieldId?: string) => {
      const prevPage = activePageRef.current;
      const prevMeta = allPagesMap[prevPage];
      if (prevMeta && canEditSection(prevMeta.sec)) {
        void persistDraft(isDirtyRef.current ? prevPage : undefined);
      }
      syncPageEndpoints(pageId);

      setFallbackPage(pageId);
      setMobileMenuOpen(false);
      if (fieldId) {
        setPortalState((prev) => ({ ...prev, showMissing: true }));
        setFocusFieldId(fieldId);
      } else {
        setFocusFieldId(null);
      }
      const targetRoute = getPageRoute(pageId);
      if (pathname?.replace(/\/+$/, "") !== targetRoute) {
        router.push(targetRoute);
      }
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [
      allPagesMap,
      canEditSection,
      persistDraft,
      syncPageEndpoints,
      pathname,
      router,
    ],
  );

  const addFlagshipRow = useCallback(() => {
    setPortalState((prev) => {
      const nextSeq = prev.seq + 1;
      const k = "f" + nextSeq;
      const addedFields: Record<string, ShpFieldDef> = {};
      registerFlagshipFields(
        (id, o) => {
          addedFields[id] = {
            id,
            type: o.type ?? "int",
            src: o.src ?? "state",
            req: o.req ?? false,
            sec: o.sec ?? "inn",
            ...o,
          };
        },
        k,
        false,
      );
      setFields((curr) => ({ ...curr, ...addedFields }));
      return {
        ...prev,
        seq: nextSeq,
        rows: { ...prev.rows, fl: [...prev.rows.fl, { k, ngf: false }] },
      };
    });
  }, []);

  const removeFlagshipRow = useCallback((k: string) => {
    const prefix = "fl_" + k + "_";
    setFields((curr) => {
      const copy = { ...curr };
      Object.keys(copy).forEach((id) => {
        if (id.startsWith(prefix)) delete copy[id];
      });
      return copy;
    });
    setPortalState((prev) => {
      const nextValues = { ...prev.values };
      Object.keys(nextValues).forEach((id) => {
        if (id.startsWith(prefix)) delete nextValues[id];
      });
      return {
        ...prev,
        values: nextValues,
        rows: {
          ...prev.rows,
          fl: prev.rows.fl.filter((r) => r.k !== k),
        },
      };
    });
  }, []);

  const addPartnerRow = useCallback(() => {
    setPortalState((prev) => {
      const nextSeq = prev.seq + 1;
      const k = "r" + nextSeq;
      const addedFields: Record<string, ShpFieldDef> = {};
      const nextVals: Record<string, FieldValue> = {};
      registerPartnerFields(
        (id, o) => {
          addedFields[id] = {
            id,
            type: o.type ?? "int",
            src: o.src ?? "state",
            req: o.req ?? false,
            sec: o.sec ?? "inn",
            ...o,
          };
          if (o.value !== undefined) nextVals[id] = o.value;
        },
        k,
        false,
      );
      setFields((curr) => ({ ...curr, ...addedFields }));
      return {
        ...prev,
        seq: nextSeq,
        values: { ...prev.values, ...nextVals },
        rows: { ...prev.rows, pr: [...prev.rows.pr, { k, ngf: false }] },
      };
    });
  }, []);

  const uploadDocument = useCallback(
    async (fieldId: string, file: File): Promise<string> => {
      const fDef = fields[fieldId];
      const form = new FormData();
      form.append("file", file);
      form.append("state", activeStateRef.current);
      form.append("year", String(currentYear));
      form.append("fieldId", fieldId);
      if (fDef?.page) form.append("pageId", fDef.page);
      if (fDef?.sec) form.append("sectionId", fDef.sec);

      const res = await httpClient.postForm<{
        url: string;
        fileName: string;
        fieldId: string;
        pageId?: string | null;
        sectionId?: string | null;
        documents?: ShpPortalState["documents"];
      }>(Endpoints.shpSubmissions.upload, form);

      setPortalState((prev) => ({
        ...prev,
        values: {
          ...prev.values,
          [fieldId]: res.url,
        },
        documents: res.documents ?? {
          ...prev.documents,
          [fieldId]: {
            url: res.url,
            name: res.fileName || file.name,
            pageId: res.pageId ?? fDef?.page ?? null,
            sectionId: res.sectionId ?? fDef?.sec ?? null,
          },
        },
      }));
      return res.url;
    },
    [fields, currentYear],
  );

  const removePartnerRow = useCallback((k: string) => {
    const prefix = "pr_" + k + "_";
    setFields((curr) => {
      const copy = { ...curr };
      Object.keys(copy).forEach((id) => {
        if (id.startsWith(prefix)) delete copy[id];
      });
      return copy;
    });
    setPortalState((prev) => {
      const nextValues = { ...prev.values };
      Object.keys(nextValues).forEach((id) => {
        if (id.startsWith(prefix)) delete nextValues[id];
      });
      return {
        ...prev,
        values: nextValues,
        rows: {
          ...prev.rows,
          pr: prev.rows.pr.filter((r) => r.k !== k),
        },
      };
    });
  }, []);

  const resolveTargetLocation = useCallback(
    (target: string): { pageId?: string; sectionId?: string } => {
      if (target.startsWith("f:")) {
        const fid = target.slice(2);
        const f = fields[fid];
        if (f) return { pageId: f.page, sectionId: f.sec };
      } else if (target.startsWith("p:")) {
        const pid = target.slice(2);
        const p = allPagesMap[pid];
        return { pageId: pid, sectionId: p?.sec };
      } else if (target.startsWith("s:")) {
        const sid = target.slice(2);
        const sec = sections.find((s) => s.id === sid);
        return { pageId: sec?.pages[0]?.id, sectionId: sid };
      }
      return { pageId: activePage };
    },
    [fields, allPagesMap, sections, activePage],
  );

  const addComment = useCallback(
    async (
      target: string,
      label: string,
      text: string,
      kind: "comment" | "question",
      recipientRoles?: CommentRecipientRole[],
    ) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const st = activeState;
      const activeRole = user?.portalView || user?.role;
      const senderGroup = resolveStakeholderGroup(activeRole);
      const allowed = getAllowedCommentRecipients(activeRole);
      const requested = Array.from(
        new Set(
          recipientRoles && recipientRoles.length > 0
            ? recipientRoles
            : allowed[0]
              ? [allowed[0]]
              : [],
        ),
      );

      if (requested.length === 0) {
        toast.error("Please select at least one recipient.");
        return;
      }
      if (senderGroup && requested.includes(senderGroup)) {
        toast.error("You cannot send a comment to your own role.");
        return;
      }

      const loc = resolveTargetLocation(target);
      const t = target.trim();
      if (
        loc.pageId === "p8" ||
        loc.pageId === "p9" ||
        t === "p:p8" ||
        t === "p:p9" ||
        t.startsWith("f:fin_") ||
        t.startsWith("f:pg")
      ) {
        toast.error(
          "Comments are not allowed on Health Finance and Spending by Programme pages.",
        );
        return;
      }

      try {
        const created = await httpClient.post<any>(Endpoints.shpComments.create, {
          state: st,
          year: currentYear,
          target,
          pageId: loc.pageId,
          sectionId: loc.sectionId,
          label,
          text: trimmed,
          kind,
          recipientRole: requested[0],
          recipientRoles: requested,
        });
        const newComment = mapBackendComment(created);
        setPortalState((prev) => ({
          ...prev,
          comments: [newComment, ...prev.comments],
        }));
        const recipientLabel = formatRecipientLabels(newComment);
        toast.success(
          `${kind === "question" ? "Question" : "Comment"} sent to ${recipientLabel} (${st} representative${requested.length > 1 ? "s" : ""} notified).`,
        );
      } catch (err) {
        console.error("Failed to save comment:", err);
        toast.error("Failed to save comment to backend.");
      }
    },
    [
      activeState,
      user?.portalView,
      user?.role,
      currentYear,
      resolveTargetLocation,
      mapBackendComment,
    ],
  );

  const toggleCommentStatus = useCallback(
    async (
      commentId: number,
      nextStatus: CommentStatus,
      resolutionNote?: string,
    ) => {
      try {
        const updated = await httpClient.patch<any>(
          Endpoints.shpComments.updateStatus(commentId),
          {
            status: nextStatus,
            ...(nextStatus === "resolved" && resolutionNote?.trim()
              ? { resolutionNote: resolutionNote.trim() }
              : {}),
          },
        );
        const mapped = mapBackendComment(updated);
        setPortalState((prev) => ({
          ...prev,
          comments: prev.comments.map((c) =>
            c.id === commentId ? mapped : c,
          ),
        }));
        void refreshNotifications();
        toast.success(
          nextStatus === "resolved"
            ? "Comment confirmed and marked as resolved."
            : "Comment reopened.",
        );
      } catch (err) {
        console.error("Failed to update comment status:", err);
        toast.error("Failed to update comment status.");
      }
    },
    [mapBackendComment, refreshNotifications],
  );

  const jumpToCommentTarget = useCallback(
    (comment: ShpComment) => {
      if (comment.target.startsWith("f:")) {
        const fid = comment.target.slice(2);
        const pid = comment.pageId || fields[fid]?.page || "p1";
        goToPage(pid, fid);
        setCommentsDrawer(null);
        return;
      }
      if (comment.target.startsWith("p:")) {
        const pid = comment.pageId || comment.target.slice(2);
        goToPage(pid);
        setCommentsDrawer(null);
        return;
      }
      if (comment.target.startsWith("s:")) {
        const sid = comment.sectionId || comment.target.slice(2);
        const sec = sections.find((s) => s.id === sid);
        const pid = comment.pageId || sec?.pages[0]?.id || "p1";
        goToPage(pid);
        setCommentsDrawer(null);
        return;
      }
      if (comment.pageId) {
        goToPage(comment.pageId);
        setCommentsDrawer(null);
      }
    },
    [fields, sections, goToPage],
  );

  const fillSample = useCallback(
    (scope: "page" | "all") => {
      setPortalState((prev) => {
        const nextValues = { ...prev.values };
        Object.values(fields).forEach((f) => {
          if (
            f.sample !== undefined &&
            (scope === "all" || f.page === activePage) &&
            (role !== "mda" || mdaSectionsList.includes(f.sec))
          ) {
            nextValues[f.id] = f.sample;
          }
        });
        return { ...prev, values: nextValues };
      });
      toast.success(
        scope === "all"
          ? "Sample figures filled across your editable sections."
          : "Sample figures filled on this page.",
      );
    },
    [fields, activePage, role, mdaSectionsList],
  );

  const demoFillRemaining = useCallback(() => {
    setPortalState((prev) => {
      const nextValues = { ...prev.values };
      Object.values(fields).forEach((f) => {
        if (
          !isFieldRequired(f, nextValues) ||
          isFieldFilled(f, nextValues[f.id]) ||
          !isEditable(f.id)
        ) {
          return;
        }
        if (f.type === "check") nextValues[f.id] = true;
        else if (f.type === "sel") {
          nextValues[f.id] = f.id.startsWith("sc_")
            ? "Not met"
            : f.opts?.[0];
        } else if (f.type === "year") nextValues[f.id] = currentYear - 1;
        else if (f.sample !== undefined) nextValues[f.id] = f.sample;
      });
      return { ...prev, values: nextValues };
    });
    toast.success("Sample values filled for remaining required gaps.");
  }, [fields, isEditable, currentYear]);

  const submitToCommissioner = useCallback(async (): Promise<boolean> => {
    if (checksResult.E.length > 0) {
      setPortalState((prev) => ({ ...prev, showMissing: true }));
      toast.error(
        `Final submission blocked: fix ${checksResult.E.length} error(s) before submitting.`,
      );
      return false;
    }

    const cur = portalStateRef.current;
    try {
      const updated = await httpClient.post<any>(
        Endpoints.shpSubmissions.submit,
        {
          state: activeState,
          year: currentYear,
          values: cur.values,
          saved: cur.saved,
          rows: cur.rows,
          seq: cur.seq,
          validationErrors: checksResult.E,
        },
      );
      applyBackendSubmission(updated, activeState);
      void refreshNotifications();
      toast.success("Submitted for MDA Officer approval.");
      return true;
    } catch (err: any) {
      console.error("Failed to submit profile:", err);
      toast.error(
        err?.message?.replace(/^API error \d+:\s*/, "") ||
        "Could not submit the profile. Fix any errors and try again.",
      );
      return false;
    }
  }, [
    checksResult.E,
    activeState,
    currentYear,
    applyBackendSubmission,
    refreshNotifications,
  ]);

  const runReviewAction = useCallback(
    async (
      action:
        | "approve_section"
        | "return_section"
        | "final_approve"
        | "reopen_form"
        | "mda_return"
        | "mda_approve"
        | "mda_return_to_dhprs"
        | "reopen_mda"
        | "ngf_approve",
      extra: { sectionId?: string; sectionName?: string; note?: string } = {},
    ) => {
      try {
        const updated = await httpClient.patch<any>(
          Endpoints.shpSubmissions.review,
          {
            state: activeState,
            year: currentYear,
            action,
            ...extra,
          },
        );
        applyBackendSubmission(updated, activeState);
        void refreshNotifications();
        return true;
      } catch (err: any) {
        console.error("Workflow action failed:", err);
        toast.error(
          err?.message?.replace(/^API error \d+:\s*/, "") ||
          "Workflow action failed.",
        );
        return false;
      }
    },
    [activeState, currentYear, applyBackendSubmission, refreshNotifications],
  );

  const approveSection = useCallback(
    (secId: string) => {
      const secName = sections.find((s) => s.id === secId)?.name || secId;
      void runReviewAction("approve_section", {
        sectionId: secId,
        sectionName: secName,
      }).then((ok) => {
        if (ok) toast.success(`Approved ${secName}.`);
      });
    },
    [sections, runReviewAction],
  );

  const returnSectionWithNote = useCallback(
    (secId: string, note: string) => {
      const trimmed = note.trim();
      if (!trimmed) return;
      const secName = sections.find((s) => s.id === secId)?.name || secId;
      void addComment("s:" + secId, secName, trimmed, "comment", ["officer"]);
      void runReviewAction("return_section", {
        sectionId: secId,
        sectionName: secName,
        note: trimmed,
      }).then((ok) => {
        if (ok) toast.success(`Returned ${secName} to the DHPRS.`);
      });
    },
    [sections, addComment, runReviewAction],
  );

  const giveFinalApproval = useCallback(() => {
    void runReviewAction("final_approve").then((ok) => {
      if (ok) {
        toast.success(
          "Commissioner approval granted. Forwarded to NGF for final approval & publishing.",
        );
      }
    });
  }, [runReviewAction]);

  const reopenForm = useCallback(() => {
    void runReviewAction("reopen_form").then((ok) => {
      if (ok) toast.success("Form reopened and recorded in version history.");
    });
  }, [runReviewAction]);

  const mdaReturnSection = useCallback(
    (secId: string) => {
      const secName = sections.find((s) => s.id === secId)?.name || secId;
      void persistDraft().then(() => {
        void runReviewAction("mda_return", {
          sectionId: secId,
          sectionName: secName,
        }).then((ok) => {
          if (ok) toast.success("Section returned to the DHPRS.");
        });
      });
    },
    [sections, persistDraft, runReviewAction],
  );

  const mdaApproveSection = useCallback(
    async (secId?: string) => {
      const secName = secId
        ? sections.find((s) => s.id === secId)?.name || secId
        : undefined;
      await persistDraft();
      const ok = await runReviewAction("mda_approve", {
        sectionId: secId,
        sectionName: secName,
      });
      if (ok) {
        toast.success(
          "MDA approval recorded. Once all assigned MDA sections approve, it moves to the Commissioner.",
        );
      }
    },
    [sections, persistDraft, runReviewAction],
  );

  const mdaReturnToDhprs = useCallback(
    async (secId: string, note: string) => {
      const trimmed = note.trim();
      if (!trimmed) return;
      const secName = sections.find((s) => s.id === secId)?.name || secId;
      await addComment("s:" + secId, secName, trimmed, "comment", ["officer"]);
      const ok = await runReviewAction("mda_return_to_dhprs", {
        sectionId: secId,
        sectionName: secName,
        note: trimmed,
      });
      if (ok) {
        toast.success(`Returned ${secName} to the DHPRS for revision.`);
      }
    },
    [sections, addComment, runReviewAction],
  );

  const reopenMdaSections = useCallback(() => {
    void runReviewAction("reopen_mda").then((ok) => {
      if (ok) toast.success("Sections reopened for the MDA officer.");
    });
  }, [runReviewAction]);

  const publishToDashboard = useCallback(
    async (targetState?: string) => {
      const st = targetState || activeState;
      try {
        await httpClient.post(Endpoints.shpSubmissions.publish, {
          state: st,
          year: currentYear,
        });
        toast.success(
          `Published ${st} (${currentYear}) data to the Analytics Dashboard.`,
        );
        void refreshSubmission(st);
        void refreshAllSubmissions();
      } catch (err: any) {
        console.error("Failed to publish to dashboard:", err);
        toast.error(
          err?.message?.replace(/^API error \d+:\s*/, "") ||
          "Failed to publish data to the dashboard.",
        );
      }
    },
    [activeState, currentYear, refreshSubmission, refreshAllSubmissions],
  );

  const addInvite = useCallback(
    async (name: string, email: string, mda: string, secs: string[]) => {
      try {
        const invited = await httpClient.post<any>(
          Endpoints.users.officialInvite,
          {
            name,
            email,
            organization: mda,
            sections: secs,
            state: activeState,
          },
        );
        const now = stamp();
        setPortalState((prev) => ({
          ...prev,
          invites: [
            {
              name: invited.name || name,
              email: invited.email || email,
              mda: invited.mda || mda,
              sections: invited.sections || secs,
              at: invited.at || now,
            },
            ...prev.invites.filter(
              (i) => i.email.toLowerCase() !== (invited.email || email).toLowerCase(),
            ),
          ],
          history: [
            ...prev.history,
            { at: now, who: actorLabel(), what: `Invited ${name} (${mda})` },
          ],
        }));
        toast.success(`Invited ${name} (${mda}) and created account.`);
      } catch (err: any) {
        console.error("Failed to invite MDA officer:", err);
        toast.error(
          err?.message?.replace(/^API error \d+:\s*/, "") ||
          "Failed to send MDA officer invitation.",
        );
      }
    },
    [activeState, actorLabel],
  );

  const myNotifications = useMemo(() => {
    const localForMe = portalState.notifications.filter((n) => n.to === role);
    return [...backendNotifications, ...localForMe];
  }, [backendNotifications, portalState.notifications, role]);

  const unreadNotificationsCount = useMemo(
    () => myNotifications.filter((n) => !n.read).length,
    [myNotifications],
  );

  const markNotificationsRead = useCallback(() => {
    setBackendNotifications((prev) =>
      prev.map((n) => (n.read ? n : { ...n, read: true })),
    );
    setPortalState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.to === role ? { ...n, read: true } : n,
      ),
    }));
    void httpClient
      .patch(`${Endpoints.shpComments.markNotificationsRead}?year=${currentYear}`, {})
      .catch((err) => {
        console.error("Failed to mark notifications read:", err);
      });
  }, [role, currentYear]);

  const openCommentsCount = useMemo(
    () => portalState.comments.filter((c) => c.status !== "resolved").length,
    [portalState.comments],
  );

  const resolvedCommentsCount = useMemo(
    () => portalState.comments.filter((c) => c.status === "resolved").length,
    [portalState.comments],
  );

  const handleNotificationClick = useCallback(
    (notification: ShpNotification) => {
      setNotificationsModalOpen(false);
      if (notification.commentId) {
        const match = portalStateRef.current.comments.find(
          (c) => c.id === notification.commentId,
        );
        if (match) {
          jumpToCommentTarget(match);
          return;
        }
      }
      goToPage("comments");
    },
    [jumpToCommentTarget, goToPage],
  );

  const signOut = () => {
    sessionStorage.clear();
    localStorage.clear();
    router.replace("/official-login");
  };

  return (
    <OfficialPortalContext.Provider
      value={{
        user,
        loading,
        currentYear,
        isNational,
        activeState,
        setActiveState,
        stateSubmissions,
        savingDraft,
        sections,
        visibleSections,
        allPagesMap,
        activePage,
        setActivePage,
        focusFieldId,
        setFocusFieldId,
        goToPage,
        status: portalState.status,
        locked,
        portalState,
        stateLgas,
        previousBaseline,
        applyPreviousPopulationBaseline,
        fields,
        calc: checksResult.C,
        checks: { E: checksResult.E, W: checksResult.W },
        overallProgress,
        sectionProgress,
        canEditSection,
        isEditable,
        isMissing,
        setFieldValue,
        uploadDocument,
        savePage,
        addFlagshipRow,
        removeFlagshipRow,
        addPartnerRow,
        removePartnerRow,
        addComment,
        toggleCommentStatus,
        resolveCommentTarget,
        setResolveCommentTarget,
        reopenCommentTarget,
        setReopenCommentTarget,
        refreshComments,
        jumpToCommentTarget,
        handleNotificationClick,
        commentsLoading,
        openCommentsCount,
        resolvedCommentsCount,
        fillSample,
        demoFillRemaining,
        submitToCommissioner,
        approveSection,
        returnSectionWithNote,
        giveFinalApproval,
        reopenForm,
        publishToDashboard,
        mdaReturnSection,
        mdaApproveSection,
        mdaReturnToDhprs,
        reopenMdaSections,
        addInvite,
        unreadNotificationsCount,
        myNotifications,
        markNotificationsRead,
        mobileMenuOpen,
        setMobileMenuOpen,
        commentsDrawer,
        setCommentsDrawer,
        lgaPickerFieldId,
        setLgaPickerFieldId,
        mdaModalOpen,
        setMdaModalOpen,
        notificationsModalOpen,
        setNotificationsModalOpen,
        dictionaryModalOpen,
        setDictionaryModalOpen,
        contactModalOpen,
        setContactModalOpen,
        docPreviewName,
        setDocPreviewName,
        docPreview,
        openDocumentPreview,
        closeDocumentPreview,
        signOut,
      }}
    >
      {children}
    </OfficialPortalContext.Provider>
  );
}

export function useOfficialPortal() {
  const ctx = useContext(OfficialPortalContext);
  if (!ctx) {
    throw new Error(
      "useOfficialPortal must be used inside OfficialPortalProvider",
    );
  }
  return ctx;
}
