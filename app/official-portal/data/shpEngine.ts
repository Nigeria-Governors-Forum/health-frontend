import {
  CHAR_LIMIT,
  SHP_CADRES,
  SHP_COVERAGE,
  SHP_FIN,
  SHP_INSURANCE,
  SHP_LGAS,
  SHP_OUTCOMES,
  SHP_QUOTAS,
  SHP_SCORECARDS,
  SHP_SERVICES,
  SHP_TRAINING,
} from "./shpData";
import type { ShpSectionDef } from "../context/OfficialPortalContext";

export type FieldSource = "ngf" | "state" | "calc";
export type FieldType =
  | "int"
  | "year"
  | "text"
  | "long"
  | "sel"
  | "area"
  | "partner"
  | "check"
  | "file"
  | "lgas"
  | "money"
  | "naira"
  | "pct";

export type FieldValue = string | number | boolean | string[] | undefined;

export interface ShpFieldDef {
  id: string;
  page: string;
  sec: string;
  type: FieldType;
  label: string;
  src: FieldSource;
  req: boolean;
  opts?: string[];
  sample?: FieldValue;
  value?: FieldValue;
  tip?: string;
  demoEdit?: boolean;
  last?: "G" | "R";
  reqIf?: (values: Record<string, FieldValue>) => boolean;
}

export interface DynamicRow {
  k: string;
  ngf: boolean;
}

export type CommentStatus = "open" | "resolved";
export type CommentRecipientRole = "officer" | "mda" | "commissioner" | "ngf";

export const COMMENT_RECIPIENT_LABELS: Record<CommentRecipientRole, string> = {
  officer: "Officer (DHPRS)",
  mda: "MDA Officer",
  commissioner: "Commissioner",
  ngf: "NGF",
};

const ALL_COMMENT_RECIPIENTS: CommentRecipientRole[] = [
  "officer",
  "mda",
  "commissioner",
  "ngf",
];

/**
 * Maps a portal/user role slug into one of the four comment stakeholder groups.
 */
export function resolveStakeholderGroup(
  role?: string | null,
): CommentRecipientRole | null {
  const r = (role ?? "").trim().toLowerCase();
  if (r === "dhprs") return "officer";
  if (r === "mda") return "mda";
  if (r === "hch") return "commissioner";
  if (
    r === "ngf" ||
    r === "h-admin" ||
    r === "s-admin" ||
    r === "admin" ||
    r === "administrator"
  ) {
    return "ngf";
  }
  return null;
}

/**
 * Returns the comment recipient roles allowed for a given sender role
 * (never allows sending a comment to one's own group).
 */
export function getAllowedCommentRecipients(
  role?: string | null,
): CommentRecipientRole[] {
  const selfGroup = resolveStakeholderGroup(role);
  return ALL_COMMENT_RECIPIENTS.filter((r) => r !== selfGroup);
}

export interface ShpComment {
  id?: number;
  state?: string;
  year?: number;
  target: string;
  pageId?: string | null;
  sectionId?: string | null;
  label: string;
  text: string;
  kind: "comment" | "question";
  recipientRole?: CommentRecipientRole | null;
  recipientRoles?: CommentRecipientRole[];
  status: CommentStatus;
  who: string;
  at: string;
  role: string;
  resolvedBy?: string | null;
  resolvedAt?: string | null;
  resolutionNote?: string | null;
}

export function getCommentRecipients(
  comment: Pick<ShpComment, "recipientRole" | "recipientRoles">,
): CommentRecipientRole[] {
  if (comment.recipientRoles && comment.recipientRoles.length > 0) {
    return comment.recipientRoles;
  }
  return comment.recipientRole ? [comment.recipientRole] : [];
}

export function formatRecipientLabels(
  comment: Pick<ShpComment, "recipientRole" | "recipientRoles">,
): string {
  const list = getCommentRecipients(comment);
  return list.map((r) => COMMENT_RECIPIENT_LABELS[r]).join(" & ");
}

export interface ShpInvite {
  name: string;
  email: string;
  mda: string;
  sections: string[];
  at: string;
}

export interface ShpHistoryItem {
  at: string;
  who: string;
  what: string;
}

export interface ShpNotification {
  id?: number;
  to: string;
  commentId?: number | null;
  at: string;
  text: string;
  read: boolean;
}

export interface SectionApproval {
  st: "approved" | "returned";
  note?: string;
}

export type SubmissionStatus =
  | "draft"
  | "mda_review"
  | "submitted"
  | "returned"
  | "approved"
  | "published";

export interface ShpCheckIssue {
  pid: string;
  fid: string;
  msg: string;
  rec?: boolean;
}

export interface BaselineLgaItem {
  id: string;
  name: string;
  wards: number | null;
  lpop: number | null;
}

export interface BaselineCoverageMetaItem {
  source: string | null;
  dataYear: string | null;
  calendarYear: number | null;
}

export interface PreviousPopulationBaseline {
  year: number;
  tpop: number | null;
  lpop: Record<string, number>;
  lgas?: BaselineLgaItem[];
  scorecardPrev?: Record<string, "G" | "R" | null>;
  coverageMeta?: Record<string, BaselineCoverageMetaItem>;
}

export interface ShpDocumentEntry {
  url: string;
  name: string;
  sectionId?: string | null;
  pageId?: string | null;
  publicId?: string | null;
  mimeType?: string | null;
  bytes?: number | null;
  uploadedAt?: string | null;
}

export interface ShpPortalState {
  status: SubmissionStatus;
  values: Record<string, FieldValue>;
  documents: Record<string, ShpDocumentEntry>;
  comments: ShpComment[];
  saved: Record<string, string>;
  approvals: Record<string, SectionApproval>;
  mdaDone: Record<string, boolean>;
  showMissing: boolean;
  invites: ShpInvite[];
  history: ShpHistoryItem[];
  notifications: ShpNotification[];
  rows: {
    fl: DynamicRow[];
    pr: DynamicRow[];
  };
  seq: number;
}

export const TAG_LABELS: Record<FieldSource, string> = {
  ngf: "NGF pre-filled",
  state: "State entry",
  calc: "Calculated",
};

export const isNum = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

export const fmt = (v: unknown): string =>
  isNum(v) ? Math.round(v).toLocaleString("en-GB") : "";

export const fmt1 = (v: unknown): string =>
  isNum(v)
    ? v.toLocaleString("en-GB", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })
    : "";

export const pct0 = (v: unknown): string =>
  isNum(v) ? Math.round(v) + "%" : "";

export const trunc = (v: unknown): number | null =>
  isNum(v) ? Math.floor(v) : null;

export const stamp = (): string =>
  new Date().toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export const naira = (bn: unknown): string => {
  if (!isNum(bn)) return "Not reported";
  if (bn >= 1000) return "₦" + (bn / 1000).toFixed(3) + " Tn";
  return "₦" + (Math.round(bn * 10) / 10).toLocaleString("en-GB") + " Bn";
};

export interface LgaListItem {
  id: string;
  name: string;
  wards?: number | null;
  lpop?: number | null;
}

export function resolveStateLgas(
  stateName: string,
  baseline?: PreviousPopulationBaseline | null,
): LgaListItem[] {
  if (baseline?.lgas && baseline.lgas.length > 0) {
    return baseline.lgas;
  }
  if ((stateName ?? "").trim().toLowerCase() === "abia") {
    return SHP_LGAS;
  }
  return [];
}

export function createInitialPortalState(
  stateName: string,
  currentYear: number,
  stateLgas?: LgaListItem[],
): { state: ShpPortalState; fields: Record<string, ShpFieldDef> } {
  const st = stateName && stateName !== "All" ? stateName : "Abia";
  const activeLgas: LgaListItem[] =
    stateLgas && stateLgas.length > 0
      ? stateLgas
      : st.trim().toLowerCase() === "abia"
        ? SHP_LGAS
        : [];
  const fields: Record<string, ShpFieldDef> = {};
  const values: Record<string, FieldValue> = {};

  const pageToSection: Record<string, string> = {
    p1: "dem",
    p2: "dem",
    p3: "cap",
    p4: "cap",
    p5: "cap",
    p6: "cap",
    p7: "cap",
    p8: "fin",
    p9: "fin",
    p16: "cov",
    p17: "cov",
    p18: "inn",
    p19: "inn",
  };
  SHP_SCORECARDS.forEach((sc) => {
    pageToSection["sc_" + sc.id] = "sc";
  });

  const reg = (
    id: string,
    o: Omit<ShpFieldDef, "id" | "sec" | "src" | "req" | "type"> & {
      sec?: string;
      src?: FieldSource;
      req?: boolean;
      type?: FieldType;
    },
  ) => {
    const def: ShpFieldDef = {
      id,
      type: o.type ?? "int",
      src: o.src ?? "state",
      req: o.req ?? false,
      sec: o.sec ?? pageToSection[o.page] ?? "dem",
      ...o,
    };
    fields[id] = def;
    if (o.value !== undefined) {
      values[id] = o.value;
    }
  };

  // Page 1
  reg("yr", {
    page: "p1",
    type: "year",
    label: "Year of creation",
    src: "ngf",
    tip: "Year the state was created. Fixed value carried forward.",
  });
  reg("land", {
    page: "p1",
    label: "Land mass (km²)",
    src: "ngf",
    tip: "Total land area of the state in square kilometres. Fixed value carried forward.",
  });
  reg("nlga", {
    page: "p1",
    label: "Local Government Areas",
    src: "ngf",
    tip: "Number of local government areas in the state.",
  });
  reg("nward", {
    page: "p1",
    label: "Political wards",
    src: "ngf",
    tip: "Number of political wards in the state.",
  });
  reg("tpop", {
    page: "p1",
    label: "Total population",
    req: true,
    sample: 4701518,
    tip: "Total population of the state for the data year, provided by the state. Whole number.",
  });
  reg("male", {
    page: "p1",
    label: "Male population",
    src: "calc",
    tip: "50.6% of total population, rounded to a whole number (Health Team rule).",
  });
  reg("female", {
    page: "p1",
    label: "Female population",
    src: "calc",
    tip: "49.4% of total population. Calculated as total minus male so the pair always adds up.",
  });
  reg("wcba", {
    page: "p1",
    label: "Women of child-bearing age",
    src: "calc",
    tip: "22% of total population, rounded to the nearest whole number.",
  });
  reg("preg", {
    page: "p1",
    label: "Pregnant women",
    src: "calc",
    tip: "5% of total population, rounded to the nearest whole number.",
  });
  reg("u1", {
    page: "p1",
    label: "Under 1",
    src: "calc",
    tip: "4% of total population, rounded to the nearest whole number.",
  });
  reg("u5", {
    page: "p1",
    label: "Under 5",
    src: "calc",
    tip: "20% of total population, rounded to the nearest whole number.",
  });
  reg("rev_p1", {
    page: "p1",
    type: "check",
    req: true,
    label: "I have reviewed the pre-filled figures on this page",
  });

  // Page 2
  activeLgas.forEach((l) => {
    const sampleRef = "pop" in l ? (l as { pop?: number; htr?: number }) : undefined;
    reg("lpop_" + l.id, {
      page: "p2",
      label: "Population, " + l.name,
      req: true,
      sample: sampleRef?.pop,
      tip: "Population of the LGA. All LGAs must add up to the total population.",
    });
    reg("lwd_" + l.id, {
      page: "p2",
      label: "Wards in " + l.name,
      src: "ngf",
      demoEdit: true,
      tip: "Number of political wards in the LGA, pre-filled by NGF.",
    });
    reg("lhtr_" + l.id, {
      page: "p2",
      label: "Hard-to-reach wards, " + l.name,
      req: true,
      sample: sampleRef?.htr,
      tip: "Communities with limited access to healthcare due to geography, insecurity or infrastructure challenges.",
    });
  });

  // Page 3
  (
    [
      ["pri", "Primary", 748, 229],
      ["sec", "Secondary", 22, 0],
      ["ter", "Tertiary", 3, 0],
    ] as const
  ).forEach(([k, n, pubSample, pvtSample]) => {
    reg("fac_" + k + "_pub", {
      page: "p3",
      label: n + " facilities, public",
      req: true,
      sample: pubSample,
      tip: "Number of public " + n.toLowerCase() + " health facilities.",
    });
    reg("fac_" + k + "_pvt", {
      page: "p3",
      label: n + " facilities, private",
      req: true,
      sample: pvtSample,
      tip: "Number of private " + n.toLowerCase() + " health facilities.",
    });
  });
  reg("fac_tot", {
    page: "p3",
    label: "Total health facilities",
    src: "calc",
    tip: "Sum of the six level of care and ownership entries.",
  });
  reg("fac_10k", {
    page: "p3",
    label: "Health facilities per Capita",
    src: "calc",
    tip: "Total facilities ÷ total population × 10,000, truncated to a whole number.",
  });

  // Page 4, 5, 6, 7
  activeLgas.forEach((l) => {
    const sampleRef = "fac" in l ? (l as { fac?: number }) : undefined;
    reg("lfac_" + l.id, {
      page: "p4",
      label: "Facilities, " + l.name,
      req: true,
      sample: sampleRef?.fac,
      tip: "Number of health facilities in the LGA. Density = LGA facilities ÷ LGA population × 10,000, truncated.",
    });
  });
  SHP_SERVICES.forEach((s) =>
    reg("svc_" + s.id, {
      page: "p5",
      label: s.label,
      req: true,
      sample: s.sample,
      tip: s.tip + " Percentage = number ÷ total facilities × 100.",
    }),
  );
  SHP_CADRES.forEach((c) =>
    reg("hw_" + c.id, {
      page: "p6",
      label: c.name,
      req: true,
      sample: c.sample,
      tip:
        "Number of " +
        c.name.toLowerCase() +
        " in the state. Density = number ÷ total population × 10,000, truncated.",
    }),
  );
  reg("hw_tot", {
    page: "p6",
    label: "Total health workforce",
    src: "calc",
    tip: "Sum of all cadres.",
  });
  SHP_TRAINING.forEach((t, i) => {
    reg("tr" + i + "_pub", {
      page: "p7",
      label: t[0] + ", public",
      src: "ngf",
      sample: t[1],
    });
    reg("tr" + i + "_pvt", {
      page: "p7",
      label: t[0] + ", private",
      src: "ngf",
      sample: t[2],
    });
  });
  SHP_QUOTAS.forEach((q, i) =>
    reg("q" + i, {
      page: "p7",
      label: "Admission quota, " + q[1],
      src: "ngf",
      sample: q[2] === null ? undefined : q[2],
    }),
  );
  reg("rev_p7", {
    page: "p7",
    type: "check",
    req: true,
    label: "I have reviewed the pre-filled figures on this page",
  });

  // Page 8 & 9
  (
    [
      ["fin_sb", "Total state budget", SHP_FIN.stateBudget],
      ["fin_sbc", "State budget, capital", SHP_FIN.stateCap],
      ["fin_sbr", "State budget, recurrent", SHP_FIN.stateRec],
      ["fin_hb", "Total health budget", SHP_FIN.healthBudget],
      ["fin_hbc", "Health budget, capital", SHP_FIN.healthCap],
      ["fin_hbr", "Health budget, recurrent", SHP_FIN.healthRec],
      ["fin_sp", "State budget performance", SHP_FIN.statePerf],
      ["fin_spc", "State budget performance, capital", SHP_FIN.statePerfCap],
      ["fin_spr", "State budget performance, recurrent", SHP_FIN.statePerfRec],
      ["fin_hp", "Health budget performance", SHP_FIN.healthPerf],
      ["fin_hpc", "Health budget performance, capital", SHP_FIN.healthPerfCap],
      ["fin_hpr", "Health budget performance, recurrent", SHP_FIN.healthPerfRec],
    ] as const
  ).forEach(([id, label, v]) =>
    reg(id, {
      page: "p8",
      type: "money",
      label,
      src: "ngf",
      sample: v,
      tip: "Pre-filled by NGF from the state budget and the Budget Implementation Report, in ₦ billions.",
    }),
  );
  reg("fin_pc", {
    page: "p8",
    type: "naira",
    label: "Health budget per capita",
    src: "ngf",
    sample: SHP_FIN.perCapita,
    tip: "Health budget ÷ total population. Calculated by NGF.",
  });
  reg("rev_p8", {
    page: "p8",
    type: "check",
    req: true,
    label: "I have reviewed the pre-filled figures on this page",
  });
  reg("fin_phc", {
    page: "p9",
    type: "money",
    label: "PHC budget",
    src: "ngf",
    sample: SHP_FIN.phc,
  });
  reg("fin_shc", {
    page: "p9",
    type: "money",
    label: "SHC and THC budget",
    src: "ngf",
    sample: SHP_FIN.shcthc,
  });
  SHP_FIN.programmes.forEach((p, i) => {
    reg("pg" + i + "_b", {
      page: "p9",
      type: "money",
      label: p[0] + ", budget",
      src: "ngf",
      sample: p[1] === null ? undefined : p[1],
    });
    reg("pg" + i + "_a", {
      page: "p9",
      type: "money",
      label: p[0] + ", actual",
      src: "ngf",
      sample: p[2] === null ? undefined : p[2],
    });
  });
  reg("rev_p9", {
    page: "p9",
    type: "check",
    req: true,
    label: "I have reviewed the pre-filled figures on this page",
  });

  // Scorecards & Insurance
  SHP_SCORECARDS.forEach((sc) => {
    sc.items.forEach((it, i) => {
      reg("sc_" + sc.id + "_" + i, {
        page: "sc_" + sc.id,
        type: "sel",
        opts: ["Met", "Not met"],
        req: true,
        label: it[0],
        src: "state",
        tip: `Select the ${currentYear} status. Met needs a validation document before submission.`,
      });
      reg("ev_" + sc.id + "_" + i, {
        page: "sc_" + sc.id,
        type: "file",
        label: "Validation document, " + it[0],
        src: "state",
      });
    });
  });
  SHP_INSURANCE.forEach((r, i) =>
    reg("ins" + i, {
      page: "sc_hi",
      label: r[0] + " enrollees",
      req: r[0] !== "TISHIP",
      sample: r[1] === null ? undefined : r[1],
      tip:
        "Number of enrollees under " +
        r[0] +
        ". Coverage = all enrollees ÷ total population × 100.",
    }),
  );

  // Coverage & Outcomes
  SHP_COVERAGE.forEach((c) =>
    reg("cov_" + c.id, {
      page: "p16",
      type: c.unit === "%" ? "pct" : "int",
      label: c.label,
      src: "ngf",
      sample: c.v,
      tip:
        (c.tip ? c.tip + " " : "") +
        (c.op ? "Target " + c.op + c.t + "%. " : "") +
        (c.src === "Survey"
          ? "Survey indicator: DHIS2 cannot supply it."
          : "Pre-filled from DHIS2."),
    }),
  );
  reg("rev_p16", {
    page: "p16",
    type: "check",
    req: true,
    label: "I have reviewed the pre-filled figures on this page",
  });
  SHP_OUTCOMES.forEach((c) =>
    reg("out_" + c.id, {
      page: "p17",
      label: c.label,
      src: "ngf",
      sample: c.v,
      tip:
        c.src === "Survey"
          ? "Survey indicator: DHIS2 cannot supply it."
          : "Pre-filled from DHIS2.",
    }),
  );
  reg("rev_p17", {
    page: "p17",
    type: "check",
    req: true,
    label: "I have reviewed the pre-filled figures on this page",
  });

  // Dynamic rows (Flagship Projects & Partners — hydrated per state from previous edition backend records)
  const seq = 0;
  const flRows: DynamicRow[] = [];
  const prRows: DynamicRow[] = [];

  const initialState: ShpPortalState = {
    status: "draft",
    values,
    documents: {},
    comments: [],
    saved: {},
    approvals: {},
    mdaDone: {},
    showMissing: false,
    invites: [
      {
        name: "MDA Officer",
        email: "officer@sphcb.example",
        mda: "State Primary Health Care Board (SPHCB)",
        sections: ["cap"],
        at: stamp(),
      },
    ],
    history: [
      {
        at: stamp(),
        who: "NGF Health Team",
        what: "Form prepared with pre-filled data and opened to the DHPRS",
      },
    ],
    notifications: [
      {
        to: "dhprs",
        at: stamp(),
        text: `NGF has opened the SHP ${currentYear} form for ${st} State.`,
        read: false,
      },
    ],
    rows: { fl: flRows, pr: prRows },
    seq,
  };

  return { state: initialState, fields };
}

export function registerFlagshipFields(
  reg: (
    id: string,
    o: Omit<ShpFieldDef, "id" | "sec" | "src" | "req" | "type"> & {
      sec?: string;
      src?: FieldSource;
      req?: boolean;
      type?: FieldType;
    },
  ) => void,
  k: string,
  pre: boolean,
  preData?: [string, string, string],
) {
  const b = "fl_" + k + "_";
  reg(b + "name", {
    page: "p18",
    sec: "inn",
    type: "text",
    req: true,
    label: "Project name",
    src: pre ? "ngf" : "state",
    demoEdit: true,
    value: preData ? preData[0] : undefined,
  });
  reg(b + "desc", {
    page: "p18",
    sec: "inn",
    type: "long",
    req: true,
    label: "Description",
    src: pre ? "ngf" : "state",
    demoEdit: true,
    value: preData ? preData[1] : undefined,
    tip: "Up to 300 characters, with a live counter.",
  });
  reg(b + "imp", {
    page: "p18",
    sec: "inn",
    type: "long",
    req: true,
    label: "Impact",
    src: pre ? "ngf" : "state",
    demoEdit: true,
    value: preData ? preData[2] : undefined,
    tip: "Up to 300 characters, with a live counter.",
  });
  reg(b + "stat", {
    page: "p18",
    sec: "inn",
    type: "sel",
    opts: ["Ongoing", "Not ongoing"],
    req: true,
    label: "Status",
  });
  reg(b + "year", {
    page: "p18",
    sec: "inn",
    type: "year",
    req: true,
    label: "Year started",
    tip: "Year the project started, four digits.",
  });
}

export function registerPartnerFields(
  reg: (
    id: string,
    o: Omit<ShpFieldDef, "id" | "sec" | "src" | "req" | "type"> & {
      sec?: string;
      src?: FieldSource;
      req?: boolean;
      type?: FieldType;
    },
  ) => void,
  k: string,
  pre: boolean,
  preData?: [string, string, "all" | "none"],
) {
  const b = "pr_" + k + "_";
  reg(b + "name", {
    page: "p19",
    sec: "inn",
    type: "partner",
    req: true,
    label: "Partner",
    src: pre ? "ngf" : "state",
    value: preData ? preData[0] : undefined,
    tip: "Choose from the NGF list, or type a new partner name.",
  });
  reg(b + "area", {
    page: "p19",
    sec: "inn",
    type: "area",
    req: true,
    label: "Intervention area",
    src: pre ? "ngf" : "state",
    value: preData ? preData[1] : undefined,
    tip: "One intervention per row. A partner working in two areas takes two rows.",
  });
  reg(b + "other", {
    page: "p19",
    sec: "inn",
    type: "text",
    req: true,
    label: "Other intervention area",
    reqIf: (vals) => vals[b + "area"] === "Other, specify",
  });
  reg(b + "lgas", {
    page: "p19",
    sec: "inn",
    type: "lgas",
    req: true,
    label: "LGAs covered",
    value: preData
      ? preData[2] === "all"
        ? SHP_LGAS.map((l) => l.id)
        : []
      : [],
    tip: "Pick the LGAs this intervention covers; the count is worked out for you.",
  });
  reg(b + "stat", {
    page: "p19",
    sec: "inn",
    type: "sel",
    opts: ["Active", "Not active"],
    req: true,
    label: "Status",
  });
  reg(b + "year", {
    page: "p19",
    sec: "inn",
    type: "year",
    label: "Year partner started (optional)",
  });
  reg(b + "end", {
    page: "p19",
    sec: "inn",
    type: "year",
    label: "Year completed (optional)",
  });
}

export function isFieldFilled(
  f: ShpFieldDef | undefined,
  v: FieldValue,
): boolean {
  if (!f) return true;
  if (f.type === "check") return v === true;
  if (f.type === "lgas") return Array.isArray(v) && v.length > 0;
  if (f.type === "int" || f.type === "year") return isNum(v);
  if (f.type === "area") {
    const str = String(v ?? "").trim();
    if (!str || str === "Others:" || str === "Other, specify") return false;
    return true;
  }
  return v !== undefined && v !== null && String(v).trim() !== "";
}

export function isFieldRequired(
  f: ShpFieldDef,
  values: Record<string, FieldValue>,
): boolean {
  return f.req && f.src !== "calc" && (!f.reqIf || f.reqIf(values));
}

export interface ComputedShpValues {
  male?: number;
  female?: number;
  wcba?: number;
  preg?: number;
  u1?: number;
  u5?: number;
  lpop: number;
  lpopAll: boolean;
  wards: number;
  wardsAll: boolean;
  htr: number;
  lfac: number;
  lfacAll: boolean;
  fac_pri: number;
  fac_sec: number;
  fac_ter: number;
  fac_pub: number;
  fac_pvt: number;
  facAll: boolean;
  fac_tot: number | null;
  fac_10k: number | null;
  hw_tot: number | null;
  hw_part: number;
  tr_pub: number;
  tr_pvt: number;
  q_tot: number;
  ins_tot: number | null;
  ins_cov: number | null;
  byKey: Record<string, number | boolean | null>;
}

export function computeShpCalc(
  values: Record<string, FieldValue>,
  fields: Record<string, ShpFieldDef>,
  stateLgas: LgaListItem[] = SHP_LGAS,
): ComputedShpValues {
  const numv = (id: string): number | null =>
    isNum(values[id]) ? (values[id] as number) : null;

  const byKey: Record<string, number | boolean | null> = {};
  const tp = numv("tpop");

  let male: number | undefined;
  let female: number | undefined;
  let wcba: number | undefined;
  let preg: number | undefined;
  let u1: number | undefined;
  let u5: number | undefined;

  if (tp !== null) {
    male = Math.round(tp * 0.506);
    female = tp - male;
    wcba = Math.round(tp * 0.22);
    preg = Math.round(tp * 0.05);
    u1 = Math.round(tp * 0.04);
    u5 = Math.round(tp * 0.2);
  }

  let lpop = 0;
  let lpopAll = stateLgas.length > 0;
  let wards = 0;
  let wardsAll = stateLgas.length > 0;
  let htr = 0;
  let lfac = 0;
  let lfacAll = stateLgas.length > 0;

  stateLgas.forEach((l) => {
    const p = numv("lpop_" + l.id);
    const w = numv("lwd_" + l.id);
    const h = numv("lhtr_" + l.id);
    const f = numv("lfac_" + l.id);
    if (p === null) lpopAll = false;
    else lpop += p;
    if (w === null) wardsAll = false;
    else wards += w;
    if (h !== null) htr += h;
    if (f === null) lfacAll = false;
    else lfac += f;
    byKey["flag_" + l.id] =
      w !== null && w > 0 && h !== null ? h / w >= 0.5 : null;
    byKey["share_" + l.id] =
      w !== null && w > 0 && h !== null ? (h / w) * 100 : null;
    byKey["lden_" + l.id] = f !== null && p ? trunc((f / p) * 10000) : null;
  });

  const lv = { pri: 0, sec: 0, ter: 0 };
  let pub = 0;
  let pvt = 0;
  let facAll = true;
  (["pri", "sec", "ter"] as const).forEach((k) => {
    const a = numv("fac_" + k + "_pub");
    const b = numv("fac_" + k + "_pvt");
    if (a === null || b === null) facAll = false;
    lv[k] = (a || 0) + (b || 0);
    pub += a || 0;
    pvt += b || 0;
  });

  const fac_tot = facAll ? pub + pvt : null;
  const fac_10k = fac_tot !== null && tp ? trunc((fac_tot / tp) * 10000) : null;

  SHP_SERVICES.forEach((s) => {
    const n = numv("svc_" + s.id);
    byKey["svp_" + s.id] = n !== null && fac_tot ? (n / fac_tot) * 100 : null;
  });

  let hw = 0;
  let hwAll = true;
  SHP_CADRES.forEach((c) => {
    const n = numv("hw_" + c.id);
    if (n === null) hwAll = false;
    else hw += n;
    byKey["hwd_" + c.id] = n !== null && tp ? trunc((n / tp) * 10000) : null;
  });

  const tr_pub = SHP_TRAINING.reduce(
    (a, _, i) => a + (numv("tr" + i + "_pub") || 0),
    0,
  );
  const tr_pvt = SHP_TRAINING.reduce(
    (a, _, i) => a + (numv("tr" + i + "_pvt") || 0),
    0,
  );
  const q_tot = SHP_QUOTAS.reduce((a, _, i) => a + (numv("q" + i) || 0), 0);

  let ins = 0;
  let insAll = true;
  SHP_INSURANCE.forEach((_, i) => {
    const n = numv("ins" + i);
    if (n === null && fields["ins" + i]?.req) insAll = false;
    ins += n || 0;
  });

  const ins_tot = insAll ? ins : null;
  const ins_cov = ins_tot !== null && tp ? (ins_tot / tp) * 100 : null;

  return {
    male,
    female,
    wcba,
    preg,
    u1,
    u5,
    lpop,
    lpopAll,
    wards,
    wardsAll,
    htr,
    lfac,
    lfacAll,
    fac_pri: lv.pri,
    fac_sec: lv.sec,
    fac_ter: lv.ter,
    fac_pub: pub,
    fac_pvt: pvt,
    facAll,
    fac_tot,
    fac_10k,
    hw_tot: hwAll ? hw : null,
    hw_part: hw,
    tr_pub,
    tr_pvt,
    q_tot,
    ins_tot,
    ins_cov,
    byKey,
  };
}

export function runShpChecks(
  portalState: ShpPortalState,
  fields: Record<string, ShpFieldDef>,
  sections: ShpSectionDef[],
  previousBaseline?: PreviousPopulationBaseline | null,
  stateLgas?: LgaListItem[],
): { E: ShpCheckIssue[]; W: ShpCheckIssue[]; C: ComputedShpValues } {
  const { values, rows } = portalState;
  const activeLgas =
    stateLgas && stateLgas.length > 0
      ? stateLgas
      : previousBaseline?.lgas && previousBaseline.lgas.length > 0
        ? previousBaseline.lgas
        : SHP_LGAS;
  const C = computeShpCalc(values, fields, activeLgas);
  const E: ShpCheckIssue[] = [];
  const W: ShpCheckIssue[] = [];

  const numv = (id: string): number | null =>
    isNum(values[id]) ? (values[id] as number) : null;

  const pageFieldsMap: Record<string, string[]> = {};
  Object.values(fields).forEach((f) => {
    (pageFieldsMap[f.page] = pageFieldsMap[f.page] || []).push(f.id);
  });

  sections.forEach((sec) =>
    sec.pages.forEach((p) =>
      (pageFieldsMap[p.id] || []).forEach((id) => {
        const f = fields[id];
        if (
          f &&
          isFieldRequired(f, values) &&
          !isFieldFilled(f, values[id])
        ) {
          E.push({ pid: p.id, fid: id, msg: f.label + ": required" });
        }
      }),
    ),
  );

  const tp = numv("tpop");
  if (
    previousBaseline &&
    isNum(previousBaseline.tpop) &&
    tp !== null &&
    tp < previousBaseline.tpop
  ) {
    E.push({
      pid: "p1",
      fid: "tpop",
      msg:
        "Total population (" +
        fmt(tp) +
        ") cannot be less than " +
        previousBaseline.year +
        " (" +
        fmt(previousBaseline.tpop) +
        ")",
    });
  }

  activeLgas.forEach((l) => {
    const prevPop = previousBaseline?.lpop?.[l.id];
    const curPop = numv("lpop_" + l.id);
    if (isNum(prevPop) && curPop !== null && curPop < prevPop) {
      E.push({
        pid: "p2",
        fid: "lpop_" + l.id,
        msg:
          l.name +
          " population (" +
          fmt(curPop) +
          ") cannot be less than " +
          previousBaseline!.year +
          " (" +
          fmt(prevPop) +
          ")",
      });
    }
  });

  if (tp !== null && C.lpopAll && C.lpop !== tp && activeLgas.length > 0) {
    E.push({
      pid: "p2",
      fid: "lpop_" + activeLgas[0].id,
      msg:
        "Population by LGA adds up to " +
        fmt(C.lpop) +
        ", not the total population of " +
        fmt(tp),
    });
  }

  activeLgas.forEach((l) => {
    const w = numv("lwd_" + l.id);
    const h = numv("lhtr_" + l.id);
    if (w !== null && h !== null && h > w) {
      E.push({
        pid: "p2",
        fid: "lhtr_" + l.id,
        msg:
          l.name +
          ": hard-to-reach wards (" +
          h +
          ") cannot be greater than wards in LGA (" +
          w +
          ")",
      });
    }
  });

  const expectedWards = numv("nward");
  if (
    expectedWards !== null &&
    C.wardsAll &&
    C.wards !== expectedWards &&
    activeLgas.length > 0
  ) {
    W.push({
      pid: "p2",
      fid: "lwd_" + activeLgas[0].id,
      msg:
        "Wards by LGA add up to " +
        fmt(C.wards) +
        ", not the state total of " +
        expectedWards,
      rec: true,
    });
  }

  if (
    C.fac_tot !== null &&
    C.lfacAll &&
    C.lfac !== C.fac_tot &&
    activeLgas.length > 0
  ) {
    W.push({
      pid: "p4",
      fid: "lfac_" + activeLgas[0].id,
      msg:
        "Facilities by LGA add up to " +
        fmt(C.lfac) +
        ", not the total of " +
        fmt(C.fac_tot),
      rec: true,
    });
  }

  SHP_SERVICES.forEach((s) => {
    const n = numv("svc_" + s.id);
    if (n !== null && C.fac_tot !== null && n > C.fac_tot) {
      if (s.group === "Essential services") {
        E.push({
          pid: "p5",
          fid: "svc_" + s.id,
          msg:
            s.label +
            " (" +
            fmt(n) +
            ") cannot exceed Total health facilities (" +
            fmt(C.fac_tot) +
            ")",
        });
      } else {
        W.push({
          pid: "p5",
          fid: "svc_" + s.id,
          msg:
            s.label +
            " (" +
            fmt(n) +
            ") is more than total facilities (" +
            fmt(C.fac_tot) +
            ")",
          rec: true,
        });
      }
    }
  });

  rows.fl.forEach((r, i) =>
    (["desc", "imp"] as const).forEach((k) => {
      const id = "fl_" + r.k + "_" + k;
      const len = String(values[id] || "").length;
      if (len > CHAR_LIMIT) {
        E.push({
          pid: "p18",
          fid: id,
          msg:
            "Project " +
            (i + 1) +
            " " +
            (k === "desc" ? "description" : "impact") +
            " is " +
            len +
            " characters; the limit is " +
            CHAR_LIMIT,
        });
      }
    }),
  );

  SHP_SCORECARDS.forEach((sc) =>
    sc.items.forEach((it, i) => {
      const id = "sc_" + sc.id + "_" + i;
      if (values[id] === "Met" && !values["ev_" + sc.id + "_" + i]) {
        E.push({
          pid: "sc_" + sc.id,
          fid: "ev_" + sc.id + "_" + i,
          msg: it[0] + ": marked Met but no validation document uploaded",
        });
      }
    }),
  );

  const seen: Record<string, number> = {};
  rows.pr.forEach((r) => {
    const nm = String(values["pr_" + r.k + "_name"] || "");
    const ar = String(values["pr_" + r.k + "_area"] || "");
    const key = nm + "|" + ar;
    if (key !== "|" && seen[key]) {
      W.push({
        pid: "p19",
        fid: "pr_" + r.k + "_name",
        msg: "Duplicate row: " + nm + ", " + ar,
        rec: true,
      });
    }
    seen[key] = 1;
  });

  return { E, W, C };
}

export function formatShownValue(
  f: ShpFieldDef | undefined,
  v: FieldValue,
  stateLgaCount: number = SHP_LGAS.length,
): string {
  if (!f) return "";
  if (f.type === "money") return naira(v);
  if (f.type === "naira") {
    return isNum(v)
      ? "₦" + v.toLocaleString("en-GB", { minimumFractionDigits: 2 })
      : "";
  }
  if (f.type === "pct") return isNum(v) ? v + "%" : "";
  if (f.type === "year") return isNum(v) ? String(v) : "";
  if (f.type === "int") return fmt(v);
  if (f.type === "check") return v ? "Confirmed" : "Not confirmed";
  if (f.type === "lgas") {
    return (Array.isArray(v) ? v.length : 0) + " of " + stateLgaCount + " LGAs";
  }
  return v == null ? "" : String(v);
}

export function getScorecardDotColor(
  statusVal: FieldValue,
  evidenceVal: FieldValue,
): "green" | "red" | "grey" | "none" {
  if (statusVal === "Not met") return "red";
  if (statusVal === "Met") return evidenceVal ? "green" : "grey";
  return "none";
}

export function computeSectionProgress(
  sec: ShpSectionDef,
  fields: Record<string, ShpFieldDef>,
  values: Record<string, FieldValue>,
): number {
  let need = 0;
  let done = 0;
  const pageIds = new Set(sec.pages.map((p) => p.id));
  Object.values(fields).forEach((f) => {
    if (
      pageIds.has(f.page) &&
      isFieldRequired(f, values) &&
      !(f.value !== undefined && isFieldFilled(f, f.value))
    ) {
      need++;
      if (isFieldFilled(f, values[f.id])) done++;
    }
  });
  return need ? Math.round((done / need) * 100) : 100;
}
