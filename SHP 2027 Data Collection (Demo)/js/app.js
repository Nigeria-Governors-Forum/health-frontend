{
/* SHP 2027 data collection tool: clickable demo for the developer.
   Everything runs in the browser and resets when the page reloads. */
const D = window.SHP;
const ST = D.STATE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isNum = v => typeof v === 'number' && Number.isFinite(v);
const fmt = v => isNum(v) ? Math.round(v).toLocaleString('en-GB') : '';
const fmt1 = v => isNum(v) ? v.toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '';
const pct0 = v => isNum(v) ? Math.round(v) + '%' : '';
const trunc = v => isNum(v) ? Math.floor(v) : null;
const stamp = () => new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const naira = bn => !isNum(bn) ? 'Not reported' : bn >= 1000 ? '₦' + (bn / 1000).toFixed(3) + ' Tn' : '₦' + (Math.round(bn * 10) / 10).toLocaleString('en-GB') + ' Bn';
const LIMIT = 300;

const ROLES = {
  dhprs: { short: 'DHPRS', name: 'Director of Health Planning, Research and Statistics', org: ST + ' State Ministry of Health', email: 'dhprs@abia.example' },
  mda: { short: 'MDA officer', name: 'MDA officer (guest login)', org: 'State Primary Health Care Board (SPHCB)', email: 'officer@sphcb.example' },
  hch: { short: 'Commissioner', name: 'Honourable Commissioner for Health', org: ST + ' State Ministry of Health', email: 'commissioner@abia.example' },
  ngf: { short: 'NGF Health Team', name: 'NGF Health Team', org: 'NGF Secretariat', email: 'health@ngf.example' }
};

const ICON = {
  info: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 7v4.5M8 4.6v.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  chat: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3h11v7.5H7l-3 2.5v-2.5H2.5z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3zM9.5 18h5M10.5 21h3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
  bell: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3a4.5 4.5 0 0 0-4.5 4.5v3L4 13h12l-1.5-2.5v-3A4.5 4.5 0 0 0 10 3zM8.3 15.5a1.8 1.8 0 0 0 3.4 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  lock: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  people: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" fill="currentColor"/><circle cx="17" cy="9" r="2.4" fill="currentColor" opacity=".7"/><path d="M3.5 19c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5zM14.5 19c.3-2.4 1.6-4 3.5-4 2 0 3 1.6 3 4z" fill="currentColor"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="currentColor" stroke-width="1.5"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" stroke-width="1.7"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.2" fill="currentColor"/></svg>',
  baby: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.2" fill="currentColor"/><path d="M7 21c0-4 2-7 5-7s5 3 5 7z" fill="currentColor"/></svg>',
  woman: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5.5" r="2.6" fill="currentColor"/><path d="M12 9c-2.2 0-3.4 1.6-4 4l-1 4h3v4h4v-4h3l-1-4c-.6-2.4-1.8-4-4-4z" fill="currentColor"/></svg>',
  facility: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V8l8-4 8 4v13z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 9v6M9 12h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};

/* ---------- Structure ---------- */
const SECTIONS = [
  { id: 'dem', n: 1, name: 'State demographics', pages: [
    { id: 'p1', t: 'Get to Know ' + ST + ' State', k: '1/2', src: 'NGF (fixed values) and State Ministry of Health' },
    { id: 'p2', t: 'Population by Local Government Area', k: '2/2', src: 'State Ministry of Health; ward counts pre-filled by NGF' }] },
  { id: 'cap', n: 2, name: 'Health system capacity', pages: [
    { id: 'p3', t: 'Health Facilities Distribution', k: '1/3', src: 'State Ministry of Health' },
    { id: 'p4', t: 'Health Facilities by Local Government Area', k: '2/3', src: 'State Ministry of Health' },
    { id: 'p5', t: 'Health Facilities by Service Provision', k: '3/3', src: 'State Ministry of Health' },
    { id: 'p6', t: 'Human Resource for Health', k: '', src: 'State Ministry of Health' },
    { id: 'p7', t: 'Health Training Institutions', k: '', src: 'Pre-filled by NGF; confirmed by the state' }] },
  { id: 'fin', n: 3, name: 'Health financing', pages: [
    { id: 'p8', t: 'Health Finance', k: '1/2', src: 'State Budget Documents and Budget Implementation Report (BIR)' },
    { id: 'p9', t: 'Health Spending by Level of Care and Programme', k: '2/2', src: 'State Budget Documents and Budget Implementation Report (BIR)' }] },
  { id: 'sc', n: 4, name: 'Scorecards', pages: D.SCORECARDS.map((s, i) => ({ id: 'sc_' + s.id, t: s.name, k: (i + 1) + '/6', src: s.source })) },
  { id: 'cov', n: 5, name: 'Service coverage and health outcomes', pages: [
    { id: 'p16', t: 'Access and Service Utilisation', k: '', src: 'Pre-filled by NGF from DHIS2; survey indicators from NMDHS 2025/26 (under consideration)' },
    { id: 'p17', t: 'Health Outcomes', k: '', src: 'Pre-filled by NGF; survey indicators from NMDHS 2025/26 (under consideration)' }] },
  { id: 'inn', n: 6, name: 'State innovations and partnership', pages: [
    { id: 'p18', t: 'Flagship Projects', k: '', src: 'State Ministry of Health' },
    { id: 'p19', t: 'Partners Mapping', k: '', src: 'State Ministry of Health; partner and intervention lists from NGF' }] }
];
const PAGE = {};
let pageNo = 5;
SECTIONS.forEach(s => s.pages.forEach(p => { p.sec = s.id; p.num = ++pageNo; PAGE[p.id] = p; }));
const SPECIAL = {
  submit: { t: 'Preview and submit' }, review: { t: 'Commissioner review' }, dash: { t: 'Progress dashboard' }, cta: { t: 'Calls to action (AI drafts)' }
};

/* ---------- State ---------- */
let S, F, PAGE_FIELDS, PREVIEW = false;
function freshState() {
  return { role: null, status: 'draft', v: {}, c: [], saved: {}, appr: {}, mdaDone: {}, showMiss: false, page: 'p1',
    invites: [{ name: 'Demo MDA officer', email: 'officer@sphcb.example', mda: 'State Primary Health Care Board (SPHCB)', sections: ['cap'], at: stamp() }],
    hist: [{ at: stamp(), who: 'NGF Health Team', what: 'Form prepared with pre-filled data and opened to the DHPRS' }],
    notes: [{ to: 'dhprs', at: stamp(), text: 'NGF has opened the SHP 2027 form for ' + ST + ' State.', read: false }],
    rows: { fl: [], pr: [] }, seq: 0 };
}

function reg(id, o) {
  const p = PAGE[o.page];
  F[id] = Object.assign({ id, type: 'int', src: 'state', req: false, sec: p ? p.sec : o.sec }, o);
  (PAGE_FIELDS[o.page] = PAGE_FIELDS[o.page] || []).push(id);
  if (o.value !== undefined) S.v[id] = o.value;
}
function unreg(prefix, page) {
  Object.keys(F).filter(k => k.startsWith(prefix)).forEach(k => { delete F[k]; delete S.v[k]; });
  PAGE_FIELDS[page] = (PAGE_FIELDS[page] || []).filter(k => !k.startsWith(prefix));
}

function buildFields() {
  F = {}; PAGE_FIELDS = {};
  const X = D.FIXED;
  reg('yr', { page: 'p1', type: 'year', label: 'Year of creation', src: 'ngf', value: X.year, tip: 'Year the state was created. Fixed value carried forward.' });
  reg('land', { page: 'p1', label: 'Land mass (km²)', src: 'ngf', value: X.land, tip: 'Total land area of the state in square kilometres. Fixed value carried forward.' });
  reg('nlga', { page: 'p1', label: 'Local Government Areas', src: 'ngf', value: X.lgas, tip: 'Number of local government areas in the state.' });
  reg('nward', { page: 'p1', label: 'Political wards', src: 'ngf', value: X.wards, tip: 'Number of political wards in the state.' });
  reg('tpop', { page: 'p1', label: 'Total population', req: true, sample: 4701518, tip: 'Total population of the state for the data year, provided by the state. Whole number.' });
  reg('male', { page: 'p1', label: 'Male population', src: 'calc', tip: '50.6% of total population, rounded to a whole number (Health Team rule).' });
  reg('female', { page: 'p1', label: 'Female population', src: 'calc', tip: '49.4% of total population. Calculated as total minus male so the pair always adds up (Claude recommendation, awaiting approval).' });
  reg('wcba', { page: 'p1', label: 'Women of child-bearing age', src: 'calc', tip: '22% of total population, rounded to the nearest whole number.' });
  reg('preg', { page: 'p1', label: 'Pregnant women', src: 'calc', tip: '5% of total population, rounded to the nearest whole number.' });
  reg('u1', { page: 'p1', label: 'Under 1', src: 'calc', tip: '4% of total population, rounded to the nearest whole number.' });
  reg('u5', { page: 'p1', label: 'Under 5', src: 'calc', tip: '20% of total population, rounded to the nearest whole number.' });
  reg('rev_p1', { page: 'p1', type: 'check', req: true, label: 'I have reviewed the pre-filled figures on this page' });

  D.LGAS.forEach(l => {
    reg('lpop_' + l.id, { page: 'p2', label: 'Population, ' + l.name, req: true, sample: l.pop, tip: 'Population of the LGA. All LGAs must add up to the total population.' });
    reg('lwd_' + l.id, { page: 'p2', label: 'Wards in ' + l.name, src: 'ngf', demoEdit: true, tip: 'Number of political wards in the LGA, pre-filled by NGF. Not in the 2026 profile: type a value in this demo to test the hard-to-reach flag.' });
    reg('lhtr_' + l.id, { page: 'p2', label: 'Hard-to-reach wards, ' + l.name, req: true, sample: l.htr, tip: 'Communities with limited access to healthcare due to geography, insecurity or infrastructure challenges.' });
  });

  [['pri', 'Primary'], ['sec', 'Secondary'], ['ter', 'Tertiary']].forEach(([k, n]) => {
    const smp = { pri: [748, 229], sec: [22, 0], ter: [3, 0] }[k];
    reg('fac_' + k + '_pub', { page: 'p3', label: n + ' facilities, public', req: true, sample: smp[0], tip: 'Number of public ' + n.toLowerCase() + ' health facilities.' });
    reg('fac_' + k + '_pvt', { page: 'p3', label: n + ' facilities, private', req: true, sample: smp[1], tip: 'Number of private ' + n.toLowerCase() + ' health facilities.' });
  });
  reg('fac_tot', { page: 'p3', label: 'Total health facilities', src: 'calc', tip: 'Sum of the six level of care and ownership entries.' });
  reg('fac_10k', { page: 'p3', label: 'Health facilities per 10,000 population', src: 'calc', tip: 'Total facilities ÷ total population × 10,000, truncated to a whole number.' });
  D.LGAS.forEach(l => reg('lfac_' + l.id, { page: 'p4', label: 'Facilities, ' + l.name, req: true, sample: l.fac, tip: 'Number of health facilities in the LGA. Density = LGA facilities ÷ LGA population × 10,000, truncated.' }));
  D.SERVICES.forEach(s => reg('svc_' + s.id, { page: 'p5', label: s.label, req: true, sample: s.sample, tip: s.tip + ' Percentage = number ÷ total facilities × 100.' }));
  D.CADRES.forEach(c => reg('hw_' + c.id, { page: 'p6', label: c.name, req: true, sample: c.sample, tip: 'Number of ' + c.name.toLowerCase() + ' in the state. Density = number ÷ total population × 10,000, truncated.' }));
  reg('hw_tot', { page: 'p6', label: 'Total health workforce', src: 'calc', tip: 'Sum of all cadres.' });
  D.TRAINING.forEach((t, i) => {
    reg('tr' + i + '_pub', { page: 'p7', label: t[0] + ', public', src: 'ngf', value: t[1] });
    reg('tr' + i + '_pvt', { page: 'p7', label: t[0] + ', private', src: 'ngf', value: t[2] });
  });
  D.QUOTAS.forEach((q, i) => reg('q' + i, { page: 'p7', label: 'Admission quota, ' + q[1], src: 'ngf', value: q[2] === null ? undefined : q[2] }));
  reg('rev_p7', { page: 'p7', type: 'check', req: true, label: 'I confirm the pre-filled institutions and quotas, or have commented where they differ' });

  const FN = D.FIN;
  [['fin_sb', 'Total state budget', FN.stateBudget], ['fin_sbc', 'State budget, capital', FN.stateCap], ['fin_sbr', 'State budget, recurrent', FN.stateRec],
   ['fin_hb', 'Total health budget', FN.healthBudget], ['fin_hbc', 'Health budget, capital', FN.healthCap], ['fin_hbr', 'Health budget, recurrent', FN.healthRec],
   ['fin_sp', 'State budget performance', FN.statePerf], ['fin_spc', 'State budget performance, capital', FN.statePerfCap], ['fin_spr', 'State budget performance, recurrent', FN.statePerfRec],
   ['fin_hp', 'Health budget performance', FN.healthPerf], ['fin_hpc', 'Health budget performance, capital', FN.healthPerfCap], ['fin_hpr', 'Health budget performance, recurrent', FN.healthPerfRec]
  ].forEach(([id, l, v]) => reg(id, { page: 'p8', type: 'money', label: l, src: 'ngf', value: v, tip: 'Pre-filled by NGF from the state budget and the Budget Implementation Report, in ₦ billions.' }));
  reg('fin_pc', { page: 'p8', type: 'naira', label: 'Health budget per capita', src: 'ngf', value: FN.perCapita, tip: 'Health budget ÷ total population. Calculated by NGF.' });
  reg('rev_p8', { page: 'p8', type: 'check', req: true, label: 'I have reviewed the budget figures and commented where they differ' });
  reg('fin_phc', { page: 'p9', type: 'money', label: 'PHC budget', src: 'ngf', value: FN.phc });
  reg('fin_shc', { page: 'p9', type: 'money', label: 'SHC and THC budget', src: 'ngf', value: FN.shcthc });
  FN.programmes.forEach((p, i) => {
    reg('pg' + i + '_b', { page: 'p9', type: 'money', label: p[0] + ', budget', src: 'ngf', value: p[1] === null ? undefined : p[1] });
    reg('pg' + i + '_a', { page: 'p9', type: 'money', label: p[0] + ', actual', src: 'ngf', value: p[2] === null ? undefined : p[2] });
  });
  reg('rev_p9', { page: 'p9', type: 'check', req: true, label: 'I have reviewed the spending figures and commented where they differ' });

  D.SCORECARDS.forEach(sc => {
    sc.items.forEach((it, i) => {
      const green = it[1] === 'G';
      reg('sc_' + sc.id + '_' + i, { page: 'sc_' + sc.id, type: 'sel', opts: ['Met', 'Not met'], req: true, label: it[0], src: green ? 'ngf' : 'state', value: green ? 'Met' : undefined, last: it[1],
        tip: green ? 'Green and validated in the last edition, so NGF has pre-filled it with the evidence it holds. Comment if it has changed.' : 'Select the 2027 status. Met needs a validation document before submission.' });
      reg('ev_' + sc.id + '_' + i, { page: 'sc_' + sc.id, type: 'file', label: 'Validation document, ' + it[0], src: green ? 'ngf' : 'state', value: green ? 'NGF evidence on file (2026 edition)' : undefined });
    });
  });
  D.INSURANCE.forEach((r, i) => reg('ins' + i, { page: 'sc_hi', label: r[0] + ' enrollees', req: r[0] !== 'TISHIP', sample: r[1] === null ? undefined : r[1], tip: 'Number of enrollees under ' + r[0] + '. Coverage = all enrollees ÷ total population × 100.' }));

  D.COVERAGE.forEach(c => reg('cov_' + c.id, { page: 'p16', type: c.unit === '%' ? 'pct' : 'int', label: c.label, src: 'ngf', value: c.v, tip: (c.tip ? c.tip + ' ' : '') + (c.op ? 'Target ' + c.op + c.t + '%. ' : '') + (c.src === 'Survey' ? 'Survey indicator: DHIS2 cannot supply it.' : 'Pre-filled from DHIS2.') }));
  reg('rev_p16', { page: 'p16', type: 'check', req: true, label: 'I have reviewed these indicators and commented where state records differ' });
  D.OUTCOMES.forEach(c => reg('out_' + c.id, { page: 'p17', label: c.label, src: 'ngf', value: c.v, tip: c.src === 'Survey' ? 'Survey indicator: DHIS2 cannot supply it.' : 'Pre-filled from DHIS2.' }));
  reg('rev_p17', { page: 'p17', type: 'check', req: true, label: 'I have reviewed these indicators and commented where state records differ' });
}

function addFlag(pre) {
  const k = 'f' + (++S.seq);
  S.rows.fl.push({ k, ngf: !!pre });
  const b = 'fl_' + k + '_';
  reg(b + 'name', { page: 'p18', type: 'text', req: true, label: 'Project name', src: pre ? 'ngf' : 'state', demoEdit: true, value: pre ? pre[0] : undefined });
  reg(b + 'desc', { page: 'p18', type: 'long', req: true, label: 'Description', src: pre ? 'ngf' : 'state', demoEdit: true, value: pre ? pre[1] : undefined, tip: 'Up to 300 characters, with a live counter.' });
  reg(b + 'imp', { page: 'p18', type: 'long', req: true, label: 'Impact', src: pre ? 'ngf' : 'state', demoEdit: true, value: pre ? pre[2] : undefined, tip: 'Up to 300 characters, with a live counter.' });
  reg(b + 'stat', { page: 'p18', type: 'sel', opts: ['Ongoing', 'Not ongoing'], req: true, label: 'Status' });
  reg(b + 'year', { page: 'p18', type: 'year', req: true, label: 'Year started', tip: 'Year the project started, four digits.' });
  return k;
}
function addPartner(pre) {
  const k = 'r' + (++S.seq);
  S.rows.pr.push({ k, ngf: !!pre });
  const b = 'pr_' + k + '_';
  reg(b + 'name', { page: 'p19', type: 'partner', req: true, label: 'Partner', src: pre ? 'ngf' : 'state', value: pre ? pre[0] : undefined, tip: 'Choose from the NGF list, or type a new partner name.' });
  reg(b + 'area', { page: 'p19', type: 'area', req: true, label: 'Intervention area', src: pre ? 'ngf' : 'state', value: pre ? pre[1] : undefined, tip: 'One intervention per row. A partner working in two areas takes two rows.' });
  reg(b + 'other', { page: 'p19', type: 'text', req: true, label: 'Other intervention area', reqIf: () => S.v[b + 'area'] === 'Other, specify' });
  reg(b + 'lgas', { page: 'p19', type: 'lgas', req: true, label: 'LGAs covered', value: pre ? (pre[2] === 'all' ? D.LGAS.map(l => l.id) : []) : [], tip: 'Pick the LGAs this intervention covers; the count is worked out for you.' });
  reg(b + 'stat', { page: 'p19', type: 'sel', opts: ['Active', 'Not active'], req: true, label: 'Status' });
  reg(b + 'year', { page: 'p19', type: 'year', label: 'Year partner started (optional)' });
  return k;
}

function resetAll(keepRole) {
  const role = keepRole ? S.role : null;
  S = freshState(); S.role = role;
  buildFields();
  D.FLAGSHIPS.forEach(f => addFlag(f));
  D.PARTNER_ROWS.forEach(p => addPartner(p));
}

/* ---------- Rules ---------- */
const val = id => S.v[id];
const numv = id => isNum(S.v[id]) ? S.v[id] : null;
function filled(id) {
  const f = F[id], v = S.v[id];
  if (!f) return true;
  if (f.type === 'check') return v === true;
  if (f.type === 'lgas') return Array.isArray(v) && v.length > 0;
  if (f.type === 'int' || f.type === 'year') return isNum(v);
  return v !== undefined && v !== null && String(v).trim() !== '';
}
const required = f => f.req && f.src !== 'calc' && (!f.reqIf || f.reqIf());

function calc() {
  const C = {};
  const tp = numv('tpop');
  if (tp !== null) {
    C.male = Math.round(tp * 0.506); C.female = tp - C.male;
    C.wcba = Math.round(tp * 0.22); C.preg = Math.round(tp * 0.05); C.u1 = Math.round(tp * 0.04); C.u5 = Math.round(tp * 0.20);
  }
  let lpop = 0, lpopAll = true, wards = 0, wardsAll = true, htr = 0, lfac = 0, lfacAll = true;
  D.LGAS.forEach(l => {
    const p = numv('lpop_' + l.id), w = numv('lwd_' + l.id), h = numv('lhtr_' + l.id), f = numv('lfac_' + l.id);
    if (p === null) lpopAll = false; else lpop += p;
    if (w === null) wardsAll = false; else wards += w;
    if (h !== null) htr += h;
    if (f === null) lfacAll = false; else lfac += f;
    C['flag_' + l.id] = (w !== null && w > 0 && h !== null) ? h / w >= 0.5 : null;
    C['share_' + l.id] = (w !== null && w > 0 && h !== null) ? h / w * 100 : null;
    C['lden_' + l.id] = (f !== null && p) ? trunc(f / p * 10000) : null;
  });
  Object.assign(C, { lpop, lpopAll, wards, wardsAll, htr, lfac, lfacAll });
  const lv = { pri: 0, sec: 0, ter: 0 }; let pub = 0, pvt = 0, facAll = true;
  ['pri', 'sec', 'ter'].forEach(k => {
    const a = numv('fac_' + k + '_pub'), b = numv('fac_' + k + '_pvt');
    if (a === null || b === null) facAll = false;
    lv[k] = (a || 0) + (b || 0); pub += a || 0; pvt += b || 0;
    C['fac_' + k] = lv[k];
  });
  C.fac_pub = pub; C.fac_pvt = pvt; C.facAll = facAll;
  C.fac_tot = facAll ? pub + pvt : null;
  C.fac_10k = (C.fac_tot !== null && tp) ? trunc(C.fac_tot / tp * 10000) : null;
  D.SERVICES.forEach(s => { const n = numv('svc_' + s.id); C['svp_' + s.id] = (n !== null && C.fac_tot) ? n / C.fac_tot * 100 : null; });
  let hw = 0, hwAll = true;
  D.CADRES.forEach(c => { const n = numv('hw_' + c.id); if (n === null) hwAll = false; else hw += n; C['hwd_' + c.id] = (n !== null && tp) ? trunc(n / tp * 10000) : null; });
  C.hw_tot = hwAll ? hw : null; C.hw_part = hw;
  C.tr_pub = D.TRAINING.reduce((a, t, i) => a + (numv('tr' + i + '_pub') || 0), 0);
  C.tr_pvt = D.TRAINING.reduce((a, t, i) => a + (numv('tr' + i + '_pvt') || 0), 0);
  C.q_tot = D.QUOTAS.reduce((a, q, i) => a + (numv('q' + i) || 0), 0);
  let ins = 0, insAll = true;
  D.INSURANCE.forEach((r, i) => { const n = numv('ins' + i); if (n === null && F['ins' + i].req) insAll = false; ins += n || 0; });
  C.ins_tot = insAll ? ins : null; C.ins_cov = (C.ins_tot !== null && tp) ? C.ins_tot / tp * 100 : null;
  return C;
}

function scColour(id) {
  const s = val(id), ev = val(id.replace(/^sc_/, 'ev_'));
  if (s === 'Not met') return 'red';
  if (s === 'Met') return ev ? 'green' : 'grey';
  return 'none';
}

function checks() {
  const C = calc(), E = [], W = [];
  SECTIONS.forEach(sec => sec.pages.forEach(p => (PAGE_FIELDS[p.id] || []).forEach(id => {
    const f = F[id]; if (f && required(f) && !filled(id)) E.push({ pid: p.id, fid: id, msg: f.label + ': required' });
  })));
  const tp = numv('tpop');
  if (tp !== null && C.lpopAll && C.lpop !== tp) E.push({ pid: 'p2', fid: 'lpop_' + D.LGAS[0].id, msg: 'Population by LGA adds up to ' + fmt(C.lpop) + ', not the total population of ' + fmt(tp) });
  D.LGAS.forEach(l => {
    const w = numv('lwd_' + l.id), h = numv('lhtr_' + l.id);
    if (w !== null && h !== null && h > w) W.push({ pid: 'p2', fid: 'lhtr_' + l.id, msg: l.name + ': more hard-to-reach wards (' + h + ') than wards (' + w + ')', rec: true });
  });
  if (C.wardsAll && C.wards !== D.FIXED.wards) W.push({ pid: 'p2', fid: 'lwd_' + D.LGAS[0].id, msg: 'Wards by LGA add up to ' + fmt(C.wards) + ', not the state total of ' + D.FIXED.wards, rec: true });
  if (C.fac_tot !== null && C.lfacAll && C.lfac !== C.fac_tot) W.push({ pid: 'p4', fid: 'lfac_' + D.LGAS[0].id, msg: 'Facilities by LGA add up to ' + fmt(C.lfac) + ', not the total of ' + fmt(C.fac_tot), rec: true });
  D.SERVICES.forEach(s => { const n = numv('svc_' + s.id); if (n !== null && C.fac_tot !== null && n > C.fac_tot) W.push({ pid: 'p5', fid: 'svc_' + s.id, msg: s.label + ' (' + fmt(n) + ') is more than total facilities (' + fmt(C.fac_tot) + ')', rec: true }); });
  S.rows.fl.forEach((r, i) => ['desc', 'imp'].forEach(k => {
    const id = 'fl_' + r.k + '_' + k, len = String(val(id) || '').length;
    if (len > LIMIT) E.push({ pid: 'p18', fid: id, msg: 'Project ' + (i + 1) + ' ' + (k === 'desc' ? 'description' : 'impact') + ' is ' + len + ' characters; the limit is ' + LIMIT });
  }));
  D.SCORECARDS.forEach(sc => sc.items.forEach((it, i) => {
    const id = 'sc_' + sc.id + '_' + i;
    if (val(id) === 'Met' && !val('ev_' + sc.id + '_' + i)) E.push({ pid: 'sc_' + sc.id, fid: 'ev_' + sc.id + '_' + i, msg: it[0] + ': marked Met but no validation document uploaded' });
  }));
  const seen = {};
  S.rows.pr.forEach(r => { const key = (val('pr_' + r.k + '_name') || '') + '|' + (val('pr_' + r.k + '_area') || ''); if (key !== '|' && seen[key]) W.push({ pid: 'p19', fid: 'pr_' + r.k + '_name', msg: 'Duplicate row: ' + (val('pr_' + r.k + '_name') || '') + ', ' + (val('pr_' + r.k + '_area') || ''), rec: true }); seen[key] = 1; });
  return { E, W, C };
}

function secProgress(secId) {
  const sec = SECTIONS.find(s => s.id === secId);
  let need = 0, done = 0;
  sec.pages.forEach(p => (PAGE_FIELDS[p.id] || []).forEach(id => { const f = F[id]; if (f && required(f)) { need++; if (filled(id)) done++; } }));
  return need ? Math.round(done / need * 100) : 100;
}
const overall = () => Math.round(SECTIONS.reduce((a, s) => a + secProgress(s.id), 0) / SECTIONS.length);

/* ---------- Permissions ---------- */
const mdaSections = () => (S.invites[0] && S.invites[0].sections) || [];
const locked = () => S.status === 'submitted' || S.status === 'approved';
function canEditSec(sec) {
  if (locked()) return false;
  if (S.role === 'dhprs') return true;
  if (S.role === 'mda') return mdaSections().includes(sec) && !S.mdaDone[sec];
  return false;
}
function editable(id) {
  const f = F[id];
  if (!f || f.src === 'calc' || PREVIEW) return false;
  if (f.src === 'ngf' && !f.demoEdit) return false;
  return canEditSec(f.sec);
}
const visibleSections = () => S.role === 'mda' ? SECTIONS.filter(s => mdaSections().includes(s.id)) : SECTIONS;

/* ---------- Small renderers ---------- */
const tip = t => t ? `<button type="button" class="tip" data-tip="${esc(t)}" aria-label="Definition">${ICON.info}</button>` : '';
const TAGS = { ngf: 'NGF pre-filled', state: 'State entry', calc: 'Calculated' };
const tag = src => `<span class="tag t-${src}">${TAGS[src]}</span>`;
function cbtn(target, label) {
  if (PREVIEW) return '';
  const n = S.c.filter(c => c.target === target).length;
  return `<button type="button" class="cbtn${n ? ' has' : ''}" data-act="cmt" data-target="${esc(target)}" data-label="${esc(label || '')}" title="Comments">${ICON.chat}<span>${n || ''}</span></button>`;
}
const lab = (id, text) => `<span class="lb">${esc(text || F[id].label)}${tip(F[id].tip)}</span>`;
function shown(id) {
  const f = F[id], v = S.v[id];
  if (f.type === 'money') return naira(v);
  if (f.type === 'naira') return isNum(v) ? '₦' + v.toLocaleString('en-GB', { minimumFractionDigits: 2 }) : '';
  if (f.type === 'pct') return isNum(v) ? v + '%' : '';
  if (f.type === 'int' || f.type === 'year') return f.type === 'year' ? (isNum(v) ? String(v) : '') : fmt(v);
  if (f.type === 'check') return v ? 'Confirmed' : 'Not confirmed';
  if (f.type === 'lgas') return (v || []).length + ' of ' + D.LGAS.length + ' LGAs';
  return v == null ? '' : String(v);
}
function miss(id) { return S.showMiss && F[id] && required(F[id]) && !filled(id) ? ' miss' : ''; }
function inp(id, cls) {
  const f = F[id], v = S.v[id];
  if (!f) return '';
  const base = `id="f-${id}" data-f="${id}" aria-label="${esc(f.label)}"`;
  if (!editable(id)) {
    if (f.type === 'check') return `<span class="ro chk-ro" id="f-${id}">${v ? '✓ ' : ''}${esc(f.label)}${v ? '' : ' (not yet confirmed)'}</span>`;
    if (f.type === 'file') return v ? `<button type="button" class="doc" id="f-${id}" data-act="doc" data-name="${esc(v)}">${esc(v)}</button>` : `<span class="ro muted" id="f-${id}">No document</span>`;
    const t = shown(id);
    return `<span class="ro ${cls || ''}${t ? '' : ' empty'}${miss(id)}" id="f-${id}">${esc(t) || (f.src === 'ngf' ? 'Pending NGF pre-fill' : 'Not entered')}</span>`;
  }
  const m = miss(id);
  switch (f.type) {
    case 'int': return `<input class="in num ${cls || ''}${m}" ${base} inputmode="numeric" autocomplete="off" value="${esc(fmt(v))}" placeholder="${f.src === 'ngf' ? 'NGF' : 'Enter'}">`;
    case 'year': return `<input class="in yr${m}" ${base} inputmode="numeric" maxlength="4" autocomplete="off" value="${isNum(v) ? v : ''}" placeholder="YYYY">`;
    case 'text': return `<input class="in${m}" ${base} autocomplete="off" value="${esc(v || '')}">`;
    case 'partner': return `<input class="in${m}" ${base} list="partners" autocomplete="off" value="${esc(v || '')}" placeholder="Choose or type a partner">`;
    case 'long': { const len = String(v || '').length; return `<textarea class="in ta${m}" ${base} rows="4">${esc(v || '')}</textarea><span class="cnt${len > LIMIT ? ' over' : ''}" data-cnt="${id}">${len} / ${LIMIT}</span>`; }
    case 'sel': return `<select class="in${m}" ${base}><option value="">Select</option>${f.opts.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    case 'area': return `<select class="in${m}" ${base}><option value="">Select an intervention area</option>${D.INTERVENTIONS.concat(['Other, specify']).map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    case 'check': return `<label class="chk${m}"><input type="checkbox" ${base}${v ? ' checked' : ''}><span>${esc(f.label)}</span></label>`;
    case 'file': return `<span class="filew">${v ? `<button type="button" class="doc" data-act="doc" data-name="${esc(v)}">${esc(v)}</button>` : ''}<label class="upl${m}" id="f-${id}">${v ? 'Replace' : 'Upload document'}<input type="file" data-f="${id}" hidden></label></span>`;
    case 'lgas': return `<button type="button" class="in lgab${m}" id="f-${id}" data-act="lgas" data-id="${id}">${(v || []).length} of ${D.LGAS.length} LGAs</button>`;
  }
  return '';
}
const out = (key, txt) => `<b class="out" data-o="${key}">${txt || ''}</b>`;
function tile(id, icon, extra) {
  const f = F[id];
  return `<div class="tile${f.src === 'calc' ? ' calc' : ''}">
    <span class="ti-ic">${icon || ICON.people}</span>
    <span class="ti-l">${lab(id)}${tag(f.src)}</span>
    <span class="ti-v">${f.src === 'calc' ? out(id) : inp(id)}${extra || ''}</span>${cbtn('f:' + id, f.label)}</div>`;
}
const guide = t => PREVIEW ? '' : `<div class="ins"><span class="ins-ic">${ICON.bulb}</span><b>Guidance</b><p>${t}</p></div>`;
const rec = t => `<p class="rec"><b>Claude recommendation, awaiting Health Team approval:</b> ${t}</p>`;
const tally = key => `<div class="tally" data-tally="${key}"></div>`;
function frame(pid, body, guideText) {
  const p = PAGE[pid];
  return `<article class="page" data-pid="${pid}">
    <header class="ph"><img src="assets/ngf-logo.png" alt="NGF"><span>${ST} State Health Profile 2027</span></header>
    <div class="pt"><h2>${esc(p.t)}</h2>${p.k ? `<span class="pk">${p.k}</span>` : ''}${cbtn('p:' + pid, p.t)}</div>
    ${guideText ? guide(guideText) : ''}${body}
    <footer class="pf"><span>Data source: ${esc(p.src)}</span><span class="pn">${p.num}</span></footer></article>`;
}
function th(text, src) { return `<th>${esc(text)}${src ? `<small>${TAGS[src]}</small>` : ''}</th>`; }

/* ---------- Pages ---------- */
const R = {};
R.p1 = () => frame('p1', `
  <div class="g-demo">
    <div class="col">${tile('yr', ICON.cal)}${tile('land', ICON.map)}${tile('nlga', ICON.pin)}${tile('nward', ICON.pin)}</div>
    <div class="col mid">${tile('tpop', ICON.people)}
      <div class="sex"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="44" fill="none" stroke="#B8860B" stroke-width="22"/><circle cx="60" cy="60" r="44" fill="none" stroke="#017F01" stroke-width="22" stroke-dasharray="${(2 * Math.PI * 44 * 0.506).toFixed(1)} 400" transform="rotate(-90 60 60)"/></svg>
        <div class="sexv"><span><i class="sw m"></i>${lab('male', 'Male, 50.6%')} ${out('male')}${cbtn('f:male', 'Male population')}</span><span><i class="sw f"></i>${lab('female', 'Female, 49.4%')} ${out('female')}${cbtn('f:female', 'Female population')}</span></div></div>
      ${PREVIEW ? '' : rec('female population is calculated as total minus male, so male and female always add up to the total.')}</div>
    <div class="col">${tile('wcba', ICON.woman)}${tile('preg', ICON.woman)}${tile('u1', ICON.baby)}${tile('u5', ICON.baby)}</div>
  </div>${inp('rev_p1')}`,
  'NGF has pre-filled the fixed values. Enter the total population; the sex breakdown and population groups are calculated for you. Comment on any pre-filled figure you disagree with.');

R.p2 = () => frame('p2', `
  <div class="scroll"><table class="tbl" id="t-lga"><thead><tr><th>S/N</th>${th('Local Government Area', 'ngf')}${th('Population', 'state')}${th('Wards in LGA', 'ngf')}${th('Hard-to-reach wards', 'state')}${th('Share hard to reach', 'calc')}<th></th></tr></thead><tbody>
  ${D.LGAS.map((l, i) => `<tr data-lga="${l.id}"><td class="sn">${String(i + 1).padStart(2, '0')}</td><td><span class="lga">${esc(l.name)}</span></td>
    <td class="n">${inp('lpop_' + l.id)}</td><td class="n">${inp('lwd_' + l.id)}</td><td class="n">${inp('lhtr_' + l.id)}</td><td class="n">${out('share_' + l.id)}</td><td>${cbtn('f:lpop_' + l.id, l.name)}</td></tr>`).join('')}
  </tbody><tfoot><tr><td></td><td>Total</td><td class="n">${out('lpop')}</td><td class="n">${out('wards')}</td><td class="n">${out('htr')}</td><td></td><td></td></tr></tfoot></table></div>
  ${tally('lpop')}${tally('wards')}
  <p class="legend"><span><i class="sw r"></i> Hard-to-reach LGA: 50% or more of its wards are hard to reach.${PREVIEW ? '' : ' Ward counts per LGA are not in the 2026 profile, so NGF must pre-fill them; in this demo you can type one to see the flag.'}</span></p>
  ${PREVIEW ? '' : rec('ward counts by LGA should add up to the state total (' + D.FIXED.wards + '), shown as a warning.')}`,
  'Enter each LGA\'s population and hard-to-reach wards. The populations must add up to the total population on page 1 before you can submit.');

R.p3 = () => {
  const card = (k, n) => `<div class="lvl"><h4>${ICON.facility}${n}</h4>
    <div class="lr">${lab('fac_' + k + '_pub', 'Public')}${inp('fac_' + k + '_pub')}${cbtn('f:fac_' + k + '_pub', n + ' public')}</div>
    <div class="lr">${lab('fac_' + k + '_pvt', 'Private')}${inp('fac_' + k + '_pvt')}${cbtn('f:fac_' + k + '_pvt', n + ' private')}</div>
    <div class="lr tot"><span>Total</span>${out('fac_' + k)}</div></div>`;
  return frame('p3', `
    <div class="kpis">${tile('fac_tot', ICON.facility)}${tile('fac_10k', ICON.facility)}</div>
    <div class="lvls">${card('pri', 'Primary')}${card('sec', 'Secondary')}${card('ter', 'Tertiary')}
      <div class="lvl sum"><h4>Total</h4><div class="lr"><span>Public</span>${out('fac_pub')}</div><div class="lr"><span>Private</span>${out('fac_pvt')}</div><div class="lr tot"><span>All</span>${out('fac_tot')}</div></div></div>`,
    'Enter facilities by level of care and ownership. Row and column totals and facilities per 10,000 population (truncated to a whole number) are calculated.');
};

R.p4 = () => frame('p4', `
  <div class="scroll"><table class="tbl"><thead><tr><th>S/N</th>${th('Local Government Area', 'ngf')}${th('Number of facilities', 'state')}${th('Population', 'state')}${th('Density per 10,000', 'calc')}<th></th></tr></thead><tbody>
  ${D.LGAS.map((l, i) => `<tr><td class="sn">${String(i + 1).padStart(2, '0')}</td><td>${esc(l.name)}</td><td class="n">${inp('lfac_' + l.id)}</td><td class="n muted">${esc(fmt(numv('lpop_' + l.id))) || 'From page 2'}</td><td class="n">${out('lden_' + l.id)}</td><td>${cbtn('f:lfac_' + l.id, l.name)}</td></tr>`).join('')}
  </tbody><tfoot><tr><td></td><td>Total</td><td class="n">${out('lfac')}</td><td></td><td></td><td></td></tr></tfoot></table></div>${tally('lfac')}
  ${PREVIEW ? '' : rec('facilities by LGA should add up to the total on page 1/3, shown as a warning.')}`,
  'Enter the number of facilities in each LGA. Density uses the LGA population from page 2 and is truncated to a whole number, never rounded up.');

R.p5 = () => {
  const groups = [...new Set(D.SERVICES.map(s => s.group))];
  return frame('p5', groups.map(g => `<h3 class="sub">${esc(g)}</h3><div class="scroll"><table class="tbl"><thead><tr><th>Service(s)</th>${th('Number', 'state')}${th('Percentage (%)', 'calc')}<th></th></tr></thead><tbody>
    ${D.SERVICES.filter(s => s.group === g).map(s => `<tr><td>${lab('svc_' + s.id, s.label)}</td><td class="n">${inp('svc_' + s.id)}</td><td class="n">${out('svp_' + s.id)}</td><td>${cbtn('f:svc_' + s.id, s.label)}</td></tr>`).join('')}</tbody></table></div>`).join('') +
    (PREVIEW ? '' : rec('percentages show one decimal place, and a count above total facilities shows a warning.')),
    'Enter how many facilities provide each service. The percentage is the number ÷ total facilities × 100.');
};

R.p6 = () => frame('p6', `<div class="kpis">${tile('hw_tot', ICON.people)}</div>
  <div class="scroll"><table class="tbl"><thead><tr>${th('Occupation', 'ngf')}${th('Number', 'state')}${th('Density per 10,000 pop.', 'calc')}<th></th></tr></thead><tbody>
  ${D.CADRES.map(c => `<tr><td>${lab('hw_' + c.id, c.name)}</td><td class="n">${inp('hw_' + c.id)}</td><td class="n">${out('hwd_' + c.id)}</td><td>${cbtn('f:hw_' + c.id, c.name)}</td></tr>`).join('')}</tbody></table></div>`,
  'Enter the number of health workers in each cadre. The total and the density per 10,000 population (truncated) are calculated.');

R.p7 = () => frame('p7', `<div class="two">
  <div><div class="scroll"><table class="tbl"><thead><tr>${th('Health training institutions', 'ngf')}<th>Public</th><th>Private</th>${th('Total', 'calc')}</tr></thead><tbody>
  ${D.TRAINING.map((t, i) => `<tr><td>${esc(t[0])}</td><td class="n">${inp('tr' + i + '_pub')}</td><td class="n">${inp('tr' + i + '_pvt')}</td><td class="n"><b>${fmt((numv('tr' + i + '_pub') || 0) + (numv('tr' + i + '_pvt') || 0))}</b></td></tr>`).join('')}
  </tbody><tfoot><tr><td>Total</td><td class="n">${out('tr_pub')}</td><td class="n">${out('tr_pvt')}</td><td class="n">${out('tr_all')}</td></tr></tfoot></table></div></div>
  <div><div class="scroll"><table class="tbl"><thead><tr>${th('Institution', 'ngf')}<th>Programme</th>${th('Admission quota', 'ngf')}<th></th></tr></thead><tbody>
  ${D.QUOTAS.map((q, i) => `<tr><td class="muted">${esc(q[0])}</td><td>${esc(q[1])}</td><td class="n">${inp('q' + i)}</td><td>${cbtn('f:q' + i, q[1])}</td></tr>`).join('')}
  </tbody><tfoot><tr><td></td><td>Total</td><td class="n">${out('q_tot')}</td><td></td></tr></tfoot></table></div>
  <p class="note">The 2026 profile printed a total of ${fmt(D.QUOTA_PRINTED_TOTAL)}; the quotas listed add up to ${fmt(D.QUOTAS.reduce((a, q) => a + (q[2] || 0), 0))}. Calculated totals stop this kind of slip.</p></div></div>
  ${inp('rev_p7')}`, 'NGF has pre-filled the training institutions and admission quotas. Confirm them, or comment on any figure that has changed.');

R.p8 = () => {
  const v = id => numv(id);
  const share = (a, b) => (isNum(a) && isNum(b) && b) ? a / b * 100 : null;
  const badge = (p, th) => `<span class="badge ${p >= th ? 'ok' : 'bad'}">${pct0(p)}</span>`;
  const card = (title, id, cap, rcu, badgeHtml, note) => `<div class="fcard"><div class="fc-h"><span>${lab(id, title)}</span>${badgeHtml || ''}${cbtn('f:' + id, title)}</div>
    <div class="fc-v">${esc(shown(id))}</div>${note ? `<p class="fc-n">${note}</p>` : ''}
    <div class="fc-rows"><div><span>Capital</span><b>${esc(naira(v(cap)))} (${pct0(share(v(cap), v(id)))})</b></div><div><span>Recurrent</span><b>${esc(naira(v(rcu)))} (${pct0(share(v(rcu), v(id)))})</b></div></div></div>`;
  const hs = share(v('fin_hb'), v('fin_sb')), sp = share(v('fin_sp'), v('fin_sb')), hp = share(v('fin_hp'), v('fin_hb'));
  return frame('p8', `<p class="sample">Sample figures for this demo: ${esc(D.FIN.source)}.</p>
    <div class="fgrid">${card('Total State Budget', 'fin_sb', 'fin_sbc', 'fin_sbr')}${card('Total Health Budget', 'fin_hb', 'fin_hbc', 'fin_hbr', badge(hs, 15), 'of total budget allocated to health')}</div>
    <p class="legend"><i class="sw g"></i> ≥15% <i class="sw r"></i> &lt;15% (Abuja Declaration)</p>
    <div class="fgrid three">${card('State Budget Performance', 'fin_sp', 'fin_spc', 'fin_spr', badge(sp, 67), '% of total budget')}${card('Health Budget Performance', 'fin_hp', 'fin_hpc', 'fin_hpr', badge(hp, 67), '% of health budget')}
      <div class="fcard pc"><div class="fc-h"><span>${lab('fin_pc', 'Health Budget per capita')}</span>${cbtn('f:fin_pc', 'Health budget per capita')}</div><div class="fc-v">${esc(shown('fin_pc'))}</div><p class="fc-n">Annual healthcare spending per person</p></div></div>
    <p class="legend"><i class="sw g"></i> ≥67% <i class="sw r"></i> &lt;67%</p>${inp('rev_p8')}`,
    'NGF has pre-filled these figures from the state budget and the Budget Implementation Report. Shares and performance rates are calculated. Comment on any figure that differs from your records.');
};

R.p9 = () => {
  const v = id => numv(id) || 0;
  const donut = (a, b, la, lb, centre) => { const t = a + b, f = t ? a / t : 0, c = 2 * Math.PI * 46;
    return `<div class="donut"><svg viewBox="0 0 120 120" role="img" aria-label="${esc(la)} ${pct0(f * 100)}"><circle cx="60" cy="60" r="46" fill="none" stroke="#F6DE9C" stroke-width="22"/><circle cx="60" cy="60" r="46" fill="none" stroke="#017F01" stroke-width="22" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 60 60)"/><text x="60" y="64" text-anchor="middle">${esc(centre)}</text></svg>
      <ul><li><i class="sw g"></i>${esc(la)} <b>${esc(naira(a))} (${pct0(f * 100)})</b></li><li><i class="sw y"></i>${esc(lb)} <b>${esc(naira(b))} (${pct0((1 - f) * 100)})</b></li></ul></div>`; };
  const progs = D.FIN.programmes.map((p, i) => [p[0], numv('pg' + i + '_b'), numv('pg' + i + '_a'), i]);
  const max = Math.max(...progs.map(p => Math.max(p[1] || 0, p[2] || 0)), 1);
  const bsum = progs.reduce((a, p) => a + (p[1] || 0), 0);
  return frame('p9', `<p class="sample">Sample figures for this demo: ${esc(D.FIN.source)}.</p>
    <div class="fgrid"><div class="fcard"><h4>Health share of total state spending</h4>${donut(v('fin_hp'), v('fin_sp') - v('fin_hp'), 'Health', 'Other sectors', naira(v('fin_sp')))}</div>
    <div class="fcard"><h4>Health budget by level of care ${cbtn('f:fin_phc', 'Level of care')}</h4>${donut(v('fin_phc'), v('fin_shc'), 'PHC budget', 'SHC and THC budget', naira(v('fin_hb')))}</div></div>
    <h3 class="sub">Programme classification (₦ Bn) <span class="key"><i class="sw g"></i>Budget <i class="sw y"></i>Actual</span></h3>
    <div class="bars">${progs.map(p => `<div class="bar-r"><span class="bl">${esc(p[0])}</span><span class="bt"><i class="b1" style="width:${(p[1] || 0) / max * 100}%"></i><i class="b2" style="width:${(p[2] || 0) / max * 100}%"></i></span><span class="bv">${p[1] === null ? 'Not reported' : p[1] + ' / ' + p[2]}</span>${cbtn('f:pg' + p[3] + '_b', p[0])}</div>`).join('')}</div>
    <p class="note">Programme budgets add up to ${naira(Math.round(bsum * 10) / 10)} against a total health budget of ${naira(v('fin_hb'))}: a gap of ₦${(Math.round((v('fin_hb') - bsum) * 10) / 10).toLocaleString('en-GB')} Bn for NGF to check.</p>
    ${inp('rev_p9')}`, 'Review how the health budget is shared between levels of care and programmes. All figures are pre-filled by NGF; comment where they differ.');
};

function scorePage(sc) {
  const pid = 'sc_' + sc.id;
  if (!sc.items.length) return frame(pid, `<div class="empty-card"><h3>Health Security returns in the fifth edition</h3><p>Health Team decision, 25 November 2026. The indicator list and validation documents will be added here by the Health Team before launch.</p></div>`, '');
  const rows = sc.items.map((it, i) => {
    const id = 'sc_' + sc.id + '_' + i, ev = 'ev_' + sc.id + '_' + i;
    return `<tr><td>${lab(id, it[0])}</td><td class="c"><i class="dot ${it[1] === 'G' ? 'green' : 'red'}" title="${it[1] === 'G' ? 'Met' : 'Not met'} in 2026"></i></td>
      <td>${inp(id)}</td><td>${inp(ev)}</td><td class="c"><i class="dot" data-dot="${id}"></i></td><td>${cbtn('f:' + id, it[0])}</td></tr>`;
  }).join('');
  let extra = '';
  if (sc.id === 'hi') extra = `<h3 class="sub">Enrollee coverage</h3><div class="two"><div class="scroll"><table class="tbl"><thead><tr>${th('Scheme', 'ngf')}${th('Enrollees', 'state')}<th></th></tr></thead><tbody>
    ${D.INSURANCE.map((r, i) => `<tr><td>${lab('ins' + i, r[0])}</td><td class="n">${inp('ins' + i)}</td><td>${cbtn('f:ins' + i, r[0])}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td>Grand total</td><td class="n">${out('ins_tot')}</td><td></td></tr></tfoot></table></div>
    <div class="cov"><div class="cov-v">${out('ins_cov')}</div><p>of residents covered by at least one form of health insurance</p><p class="note">The 2026 profile printed a grand total of ${fmt(D.INSURANCE_PRINTED_TOTAL)}, which leaves out "Others" (${fmt(2540)}).</p></div></div>`;
  return frame(pid, `<div class="scroll"><table class="tbl sc"><thead><tr><th>Indicator</th><th class="c">2026</th><th>2027 status</th><th>Validation evidence</th><th class="c">Status</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="legend"><i class="dot green"></i> Met and validated <i class="dot red"></i> Not met <i class="dot grey"></i> Not validated (no document yet)${PREVIEW ? '' : '. The validation document list for each indicator will be supplied by NGF.'}</p>${extra}`,
    'Indicators that were green and validated last edition are pre-filled, with the evidence NGF holds beside them. Update the rest. An indicator marked Met needs a validation document before you can submit.');
}
D.SCORECARDS.forEach(sc => { R['sc_' + sc.id] = () => scorePage(sc); });

R.p16 = () => {
  const groups = [...new Set(D.COVERAGE.map(c => c.group))];
  return frame('p16', groups.map(g => `<h3 class="sub">${esc(g)}</h3><div class="ctiles">${D.COVERAGE.filter(c => c.group === g).map(c => {
    const id = 'cov_' + c.id, v = numv(id), ok = c.op ? (c.op === '>' ? v > c.t : v < c.t) : null;
    return `<div class="ctile ${ok === null ? '' : ok ? 'ok' : 'bad'}"><span class="ct-l">${lab(id, c.label)}</span><b class="ct-v">${esc(shown(id))}</b>
      ${c.op ? `<span class="ct-t">Target: ${c.op}${c.t}%</span>` : ''}<span class="tag ${c.src === 'Survey' ? 't-survey' : 't-ngf'}">${c.src === 'Survey' ? 'Survey: NMDHS 2025/26 under consideration' : 'NGF pre-filled: DHIS2'}</span>${cbtn('f:' + id, c.label)}</div>`;
  }).join('')}</div>`).join('') + `<p class="sample">Values shown are the 2026 Abia profile figures, as samples.</p>${inp('rev_p16')}`,
  'NGF has pre-filled these indicators. Green meets the target, red does not. Comment on any indicator where your records differ.');
};
R.p17 = () => frame('p17', `<div class="ctiles five">${D.OUTCOMES.map(c => { const id = 'out_' + c.id;
  return `<div class="ctile"><span class="ct-l">${lab(id, c.label)}</span><b class="ct-v">${esc(shown(id))}</b><span class="tag ${c.src === 'Survey' ? 't-survey' : 't-ngf'}">${c.src === 'Survey' ? 'Survey: NMDHS 2025/26 under consideration' : 'NGF pre-filled'}</span>${cbtn('f:' + id, c.label)}</div>`; }).join('')}</div>
  <p class="sample">Values shown are the 2026 Abia profile figures, as samples.</p>${inp('rev_p17')}`,
  'NGF has pre-filled these outcome figures. Comment where your records differ.');

R.p18 = () => {
  const ed = canEditSec('inn') && !PREVIEW;
  return frame('p18', `<div class="projects">${S.rows.fl.map((r, i) => { const b = 'fl_' + r.k + '_';
    return `<div class="proj"><span class="pnum">${String(i + 1).padStart(2, '0')}</span>
      <div class="pf-g"><label class="wide">${lab(b + 'name')}${r.ngf ? tag('ngf') : tag('state')}${inp(b + 'name')}</label>
      <label class="wide">${lab(b + 'desc')}${inp(b + 'desc')}</label><label class="wide">${lab(b + 'imp')}${inp(b + 'imp')}</label>
      <label>${lab(b + 'stat')}${inp(b + 'stat')}</label><label>${lab(b + 'year')}${inp(b + 'year')}</label></div>
      <div class="pact">${cbtn('f:' + b + 'name', 'Project ' + (i + 1))}${ed && !r.ngf ? `<button type="button" class="lnk" data-act="delrow" data-k="${r.k}" data-kind="fl">Remove</button>` : ''}</div></div>`; }).join('')}</div>
    ${ed ? '<button type="button" class="btn ghost" data-act="addrow" data-kind="fl">Add a project</button>' : ''}`,
  'Last edition\'s projects are pre-filled. Edit them, set their status and start year, or add new ones. Description and impact are limited to 300 characters each.');
};
R.p19 = () => {
  const ed = canEditSec('inn') && !PREVIEW;
  return frame('p19', `<div class="scroll"><table class="tbl prt"><thead><tr><th>S/N</th>${th('Implementing partner', 'ngf')}${th('Intervention area', 'ngf')}${th('Coverage (no. of LGAs)', 'state')}${th('Status', 'state')}${th('Year started', 'state')}<th></th></tr></thead><tbody>
    ${S.rows.pr.map((r, i) => { const b = 'pr_' + r.k + '_', isOther = val(b + 'area') === 'Other, specify';
      const nameCell = r.ngf ? `<span class="ro">${esc(val(b + 'name'))}</span>` : inp(b + 'name');
      const areaCell = r.ngf ? `<span class="ro">${esc(val(b + 'area'))}</span>` : inp(b + 'area') + (isOther ? inp(b + 'other') : '');
      const newP = !r.ngf && val(b + 'name') && !D.PARTNERS.includes(val(b + 'name')) ? '<span class="tag t-new">New partner</span>' : '';
      return `<tr><td class="sn">${String(i + 1).padStart(2, '0')}</td><td>${nameCell}${newP}</td><td>${areaCell}</td><td>${inp(b + 'lgas')}</td><td>${inp(b + 'stat')}</td><td>${inp(b + 'year')}</td>
        <td>${cbtn('f:' + b + 'name', 'Partner row ' + (i + 1))}${ed && !r.ngf ? `<button type="button" class="lnk" data-act="delrow" data-k="${r.k}" data-kind="pr">Remove</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
    ${ed ? '<button type="button" class="btn ghost" data-act="addrow" data-kind="pr">Add a partner row</button>' : ''}
    ${PREVIEW ? '' : rec('LGAs are picked from the state\'s own list rather than typed as a number, so the count is always right and maps can be drawn later.')}
    <p class="note">One row per partner and intervention. The 2026 profile shows the Institute of Human Virology Nigeria in 1 LGA without naming it, so that row needs the LGA picked.</p>`,
  'Partners from the last edition are pre-filled. Mark each as active or not active, and add new partners from the NGF list (or type a new name) with their intervention area and the LGAs covered.');
};

/* ---------- Special views ---------- */
function issuesHtml(list, warn) {
  if (!list.length) return '';
  const byPage = {};
  list.forEach(x => (byPage[x.pid] = byPage[x.pid] || []).push(x));
  return Object.keys(byPage).map(pid => `<details class="iss${warn ? ' warn' : ''}"${warn ? '' : ' open'}><summary><b>${esc(PAGE[pid].t)}</b> <span>${byPage[pid].length} ${warn ? 'warning' : 'item'}${byPage[pid].length > 1 ? 's' : ''}</span></summary><ul>
    ${byPage[pid].map(x => `<li><button type="button" class="lnk" data-act="goto" data-pid="${x.pid}" data-fid="${x.fid}">${esc(x.msg)}</button>${x.rec ? ' <small>(Claude recommendation)</small>' : ''}</li>`).join('')}</ul></details>`).join('');
}
function previewAll() {
  PREVIEW = true;
  const html = visibleSections().map(s => `<h3 class="pv-sec">${s.n}. ${esc(s.name)}</h3>` + s.pages.map(p => R[p.id]()).join('')).join('');
  PREVIEW = false;
  return `<div class="preview">${html}</div>`;
}
R.submit = () => {
  const { E, W } = checks();
  const canSubmit = S.role === 'dhprs' && !locked();
  let head;
  if (S.status === 'approved') head = `<div class="banner ok"><b>Approved by the Honourable Commissioner for Health.</b> NGF has been notified. The form is locked; NGF can reopen it on request.</div>`;
  else if (S.status === 'submitted') head = `<div class="banner"><b>Submitted.</b> The data you have submitted will be sent to the Honourable Commissioner for Health for approval. The form is locked while it is reviewed.</div>`;
  else head = E.length ? `<div class="banner bad"><b>${E.length} item${E.length > 1 ? 's' : ''} to fix before you can submit.</b> Select an item to go straight to it.</div>` : `<div class="banner ok"><b>Ready to submit.</b> Every required field is complete and every tally adds up.</div>`;
  return `<div class="spage"><h2>Preview and submit</h2>${head}
    ${locked() ? '' : issuesHtml(E, false)}${W.length && !locked() ? '<h3 class="sub">Warnings (these do not block submission)</h3>' + issuesHtml(W, true) : ''}
    <div class="actions">${canSubmit ? `<button type="button" class="btn" data-act="submit"${E.length ? ' disabled' : ''}>Submit to the Commissioner</button>` : ''}
      ${canSubmit && E.length ? '<button type="button" class="btn ghost" data-act="demofill">Demo shortcut: fill remaining gaps</button>' : ''}
      <button type="button" class="btn ghost" data-act="copycsv">Copy the state's copy (CSV)</button></div>
    <p class="note">The live tool offers the state's copy as a PDF or Excel download. This demo copies the data as CSV instead, because downloads are blocked here.</p>
    <h3 class="sub">Preview: the profile as it will print</h3>${previewAll()}</div>`;
};
R.review = () => {
  const st = S.status;
  const rows = SECTIONS.map(s => { const a = S.appr[s.id] || {};
    return `<div class="rv"><div><b>${s.n}. ${esc(s.name)}</b> <span class="chip ${a.st || 'pending'}">${a.st === 'approved' ? 'Approved' : a.st === 'returned' ? 'Returned' : 'Awaiting review'}</span>${a.note ? `<p class="muted">Your comment: ${esc(a.note)}</p>` : ''}</div>
      <div class="rv-a"><button type="button" class="lnk" data-act="gosec" data-sec="${s.id}">View</button>${st === 'submitted' && a.st !== 'approved' ? `<button type="button" class="btn sm" data-act="apsec" data-sec="${s.id}">Approve section</button><button type="button" class="btn sm ghost" data-act="retsec" data-sec="${s.id}">Return with comments</button>` : ''}</div></div>`; }).join('');
  const all = SECTIONS.every(s => (S.appr[s.id] || {}).st === 'approved');
  const msg = st === 'draft' ? 'Nothing to approve yet. The DHPRS has not submitted the form.' : st === 'returned' ? 'You returned the form to the DHPRS. It comes back here when they resubmit.' : st === 'approved' ? 'You have given final approval. NGF has been notified.' : 'The DHPRS has submitted the form. Approve each section, or return it with comments, then give final approval.';
  return `<div class="spage"><h2>Commissioner review</h2><div class="banner${st === 'approved' ? ' ok' : ''}">${msg}</div>
    <div class="rvs">${rows}</div>
    ${st === 'submitted' ? `<div class="actions"><button type="button" class="btn" data-act="final"${all ? '' : ' disabled'}>Give final approval</button><span class="muted">${all ? 'All sections approved.' : 'Final approval opens once every section is approved.'}</span></div>` : ''}</div>`;
};
R.dash = () => {
  const p = overall(), q = S.c.filter(c => c.kind === 'question');
  const stLabel = { draft: 'In progress', submitted: 'Awaiting Commissioner', returned: 'Returned to DHPRS', approved: 'Approved' }[S.status];
  const last = S.hist[S.hist.length - 1];
  return `<div class="spage"><h2>Progress dashboard: 36 States and the FCT</h2>
    <div class="kpis4"><div><b>1</b><span>form opened (demo)</span></div><div><b>${S.status === 'draft' || S.status === 'returned' ? 0 : 1}</b><span>submitted</span></div><div><b>${S.status === 'approved' ? 1 : 0}</b><span>approved</span></div><div><b>${q.length}</b><span>questions from states</span></div></div>
    <div class="scroll"><table class="tbl dash"><thead><tr><th>State</th><th>Status</th><th>Progress</th><th>Last activity</th><th></th></tr></thead><tbody>
    ${D.STATES.map(s => s === ST ? `<tr class="live"><td><b>${esc(s)}</b></td><td><span class="chip ${S.status}">${stLabel}</span></td><td><span class="mini"><i style="width:${p}%"></i></span> ${p}%</td><td>${esc(last.at)}: ${esc(last.what)}</td>
      <td class="acts"><button type="button" class="lnk" data-act="gopage" data-pid="p1">View form</button><button type="button" class="lnk" data-act="remind">Send reminder</button>${locked() ? '<button type="button" class="lnk" data-act="reopen">Reopen form</button>' : ''}</td></tr>`
      : `<tr class="off"><td>${esc(s)}</td><td colspan="4" class="muted">Not opened in this demo</td></tr>`).join('')}</tbody></table></div>
    <div class="two"><div><h3 class="sub">Questions from states</h3>${q.length ? `<ul class="feed">${q.map(c => `<li><b>${esc(c.who)}</b> on ${esc(c.label)}: ${esc(c.text)} <small>${esc(c.at)}</small></li>`).join('')}</ul>` : '<p class="muted">No questions yet. States ask from the help bar on any page.</p>'}</div>
    <div><h3 class="sub">Version history</h3><ul class="feed">${S.hist.slice().reverse().map(h => `<li><b>${esc(h.who)}</b>: ${esc(h.what)} <small>${esc(h.at)}</small></li>`).join('')}</ul></div></div>
    <div class="actions"><button type="button" class="btn ghost" data-act="dict">Open the data dictionary</button></div></div>`;
};
R.cta = () => `<div class="spage"><h2>Summary of calls to action</h2>
  <div class="ins"><span class="ins-ic">${ICON.bulb}</span><b>How it works</b><p>Health Team decision: AI drafts each page's insight and calls to action from the approved data. Claude recommendation, awaiting approval: the Health Team reviews and approves every draft before print, in the governor facing style ("The State Government should:").</p></div>
  <div class="ctas">${SECTIONS.map(s => `<div class="ctac"><h4>${esc(s.name)}</h4><p class="muted">${S.status === 'approved' ? 'Ready for an AI draft.' : 'Available once the Commissioner approves the submission.'}</p><button type="button" class="btn sm ghost" data-act="aidraft"${S.status === 'approved' ? '' : ' disabled'}>Draft insight and calls to action</button></div>`).join('')}</div>
  <p class="note">The calls to action are written by NGF and are not part of the state's form.</p></div>`;

/* ---------- Shell ---------- */
function navHtml() {
  const special = { dhprs: [], mda: [], hch: ['review'], ngf: ['dash', 'cta'] }[S.role];
  const sp = special.map(k => `<button type="button" class="nv sp${S.page === k ? ' on' : ''}" data-act="gopage" data-pid="${k}">${esc(SPECIAL[k].t)}</button>`).join('');
  const secs = visibleSections().map(s => { const pr = secProgress(s.id), a = S.appr[s.id] || {};
    const chip = a.st ? `<span class="chip ${a.st}">${a.st === 'approved' ? 'Approved' : 'Returned'}</span>` : S.mdaDone[s.id] ? '<span class="chip returned">With DHPRS</span>' : '';
    return `<div class="ns${s.pages.some(p => p.id === S.page) ? ' open' : ''}"><button type="button" class="nh" data-act="gopage" data-pid="${s.pages[0].id}"><span class="nn">${s.n}</span><span class="nt">${esc(s.name)}</span><span class="np">${pr}%</span></button>${chip}
      <span class="mini"><i style="width:${pr}%"></i></span><div class="npages">${s.pages.map(p => `<button type="button" class="nv${S.page === p.id ? ' on' : ''}" data-act="gopage" data-pid="${p.id}">${esc(p.t)}${p.k ? ' ' + p.k : ''}${S.saved[p.id] ? ' <small>Saved</small>' : ''}</button>`).join('')}</div></div>`; }).join('');
  const tail = S.role === 'dhprs' || S.role === 'hch' || S.role === 'ngf' ? `<button type="button" class="nv sp${S.page === 'submit' ? ' on' : ''}" data-act="gopage" data-pid="submit">${S.role === 'dhprs' ? 'Preview and submit' : 'Preview the profile'}</button>` : '';
  const p = S.role === 'mda' ? Math.round(visibleSections().reduce((a, s) => a + secProgress(s.id), 0) / Math.max(visibleSections().length, 1)) : overall();
  return `<div class="prog"><div class="pg-h"><span>${S.role === 'mda' ? 'Your sections' : 'Form completion'}</span><b>${p}%</b></div><span class="bigbar"><i style="width:${p}%"></i></span><small>Each section carries an equal share (assumption, to confirm).</small></div>
    <button type="button" class="nv allsec" data-act="allsec">${$('#side') && $('#side').classList.contains('all') ? 'Show current section only' : 'Show all sections'}</button>${sp}${secs}${tail}`;
}
function statusPill() {
  return { draft: '<span class="pill">Draft</span>', submitted: '<span class="pill wait">Awaiting Commissioner approval</span>', returned: '<span class="pill bad">Returned to DHPRS</span>', approved: '<span class="pill ok">Approved</span>' }[S.status];
}
function banner() {
  if (['submit', 'review', 'dash', 'cta'].includes(S.page)) return '';
  const sec = PAGE[S.page] && PAGE[S.page].sec;
  if (S.role === 'mda') return S.mdaDone[sec] ? `<div class="banner">You returned this section to the DHPRS. It is read only unless the DHPRS reopens it.</div>`
    : `<div class="banner">${ICON.lock} Guest access: you can fill only <b>${mdaSections().map(id => SECTIONS.find(s => s.id === id).name).join(', ')}</b>. When it is complete, return it to the DHPRS. <button type="button" class="btn sm" data-act="mdareturn" data-sec="${sec}">Return section to the DHPRS</button></div>`;
  if (S.role === 'dhprs' && S.status === 'returned') { const r = SECTIONS.filter(s => (S.appr[s.id] || {}).st === 'returned');
    return `<div class="banner bad"><b>Returned by the Commissioner.</b>${r.map(s => `<span>${esc(s.name)}: “${esc(S.appr[s.id].note)}”</span>`).join('')}<span>Make the changes, then resubmit from Preview and submit.</span></div>`; }
  if (S.role === 'dhprs' && locked()) return `<div class="banner">${ICON.lock} The form is locked while it is ${S.status === 'approved' ? 'approved' : 'with the Commissioner'}. NGF can reopen it on request.</div>`;
  if (S.role === 'hch' || S.role === 'ngf') return `<div class="banner">Read only. Use the comment buttons to leave a comment on any field, page or section.</div>`;
  return '';
}
function pageFoot() {
  const pid = S.page; if (!PAGE[pid]) return '';
  const list = SECTIONS.flatMap(s => visibleSections().includes(s) ? s.pages : []);
  const i = list.findIndex(p => p.id === pid);
  const cm = S.c.filter(c => c.target === 'p:' + pid);
  const ed = canEditSec(PAGE[pid].sec);
  return `<section class="pcom"><h3>Comments on this page</h3>${cm.length ? `<ul class="feed">${cm.map(c => `<li class="${c.kind === 'question' ? 'q' : ''}"><b>${esc(c.who)}</b>${c.kind === 'question' ? ' <span class="tag t-new">Question to NGF</span>' : ''}: ${esc(c.text)} <small>${esc(c.at)}</small></li>`).join('')}</ul>` : '<p class="muted">No comments yet.</p>'}
    <form class="cform" data-target="p:${pid}" data-label="${esc(PAGE[pid].t)}"><textarea name="t" rows="2" placeholder="Add a comment on this page" aria-label="Comment on this page"></textarea>
    <div class="cf-a"><select name="k" aria-label="Comment type"><option value="comment">Comment</option><option value="question">Question to NGF</option></select><button class="btn sm">Post</button></div></form>
    <div class="help"><span>Help:</span><button type="button" class="lnk" data-act="dict">Data dictionary</button><button type="button" class="lnk" data-act="video">Walkthrough video</button><button type="button" class="lnk" data-act="contact">Contact NGF</button><button type="button" class="lnk" data-act="ask">Ask NGF a question</button><button type="button" class="lnk" data-act="cmt" data-target="s:${PAGE[pid].sec}" data-label="${esc(SECTIONS.find(s => s.id === PAGE[pid].sec).name)}">Section comments</button></div></section>
    <div class="navb">${i > 0 ? `<button type="button" class="btn ghost" data-act="gopage" data-pid="${list[i - 1].id}">Previous</button>` : '<span></span>'}
      <span>${ed ? `<button type="button" class="btn ghost" data-act="save">Save page</button> ` : ''}${i < list.length - 1 ? `<button type="button" class="btn" data-act="next" data-pid="${list[i + 1].id}">${ed ? 'Save and continue' : 'Next page'}</button>` : (S.role === 'dhprs' ? '<button type="button" class="btn" data-act="next" data-pid="submit">Save and preview</button>' : '')}</span></div>`;
}

function render() {
  $('#side').innerHTML = navHtml();
  const r = ROLES[S.role];
  $('#who').innerHTML = `<b>${esc(r.short)}</b><span>${esc(S.role === 'mda' ? S.invites[0].mda : r.org)}</span>`;
  $('#status').innerHTML = statusPill();
  const mine = S.notes.filter(n => n.to === S.role);
  const unread = mine.filter(n => !n.read).length;
  $('#bell').innerHTML = ICON.bell + (unread ? `<span>${unread}</span>` : '');
  $('#invite').hidden = S.role !== 'dhprs';
  $$('#demo [data-role]').forEach(b => b.classList.toggle('on', b.dataset.role === S.role));
  const body = (R[S.page] || R.p1)();
  $('#main').innerHTML = banner() + body + pageFoot();
  recompute();
}
function recompute() {
  const { C } = checks();
  const set = (k, t) => $$(`[data-o="${k}"]`).forEach(e => { e.textContent = t; });
  ['male', 'female', 'wcba', 'preg', 'u1', 'u5', 'fac_pri', 'fac_sec', 'fac_ter', 'fac_pub', 'fac_pvt', 'tr_pub', 'tr_pvt', 'q_tot', 'htr'].forEach(k => set(k, fmt(C[k])));
  set('tr_all', fmt(C.tr_pub + C.tr_pvt));
  set('fac_tot', C.fac_tot === null ? 'Awaiting entries' : fmt(C.fac_tot));
  set('fac_10k', C.fac_tot === null ? 'Awaiting entries' : numv('tpop') === null ? 'Needs total population' : fmt(C.fac_10k));
  set('hw_tot', C.hw_tot === null ? 'Awaiting entries' : fmt(C.hw_tot));
  set('ins_tot', C.ins_tot === null ? '' : fmt(C.ins_tot));
  set('ins_cov', C.ins_cov === null ? '' : fmt1(C.ins_cov) + '%');
  set('lpop', fmt(C.lpop)); set('wards', fmt(C.wards)); set('lfac', fmt(C.lfac));
  D.LGAS.forEach(l => {
    set('share_' + l.id, C['share_' + l.id] === null ? '' : Math.round(C['share_' + l.id]) + '%');
    set('lden_' + l.id, C['lden_' + l.id] === null ? '' : String(C['lden_' + l.id]));
    const tr = $(`tr[data-lga="${l.id}"]`); if (tr) tr.classList.toggle('flag', C['flag_' + l.id] === true);
  });
  D.SERVICES.forEach(s => set('svp_' + s.id, C['svp_' + s.id] === null ? '' : fmt1(C['svp_' + s.id])));
  D.CADRES.forEach(c => set('hwd_' + c.id, C['hwd_' + c.id] === null ? '' : String(C['hwd_' + c.id])));
  $$('[data-dot]').forEach(e => { e.className = 'dot ' + scColour(e.dataset.dot); });
  const tp = numv('tpop');
  const tl = (k, html, cls) => $$(`[data-tally="${k}"]`).forEach(e => { e.className = 'tally ' + (cls || ''); e.innerHTML = html; });
  if (tp === null || !C.lpopAll) tl('lpop', 'Tally: LGA populations must add up to the total population (' + (tp === null ? 'enter it on page 1' : fmt(tp)) + ').', '');
  else if (C.lpop === tp) tl('lpop', '✓ LGA populations add up to the total population (' + fmt(tp) + ').', 'ok');
  else tl('lpop', '✗ LGA populations add up to ' + fmt(C.lpop) + ', ' + fmt(Math.abs(C.lpop - tp)) + (C.lpop < tp ? ' short of' : ' more than') + ' the total population of ' + fmt(tp) + '. This blocks submission.', 'bad');
  tl('wards', C.wardsAll ? (C.wards === D.FIXED.wards ? '✓ Wards add up to the state total of ' + D.FIXED.wards + '.' : '! Wards add up to ' + fmt(C.wards) + ', not ' + D.FIXED.wards + '. Warning only.') : '', C.wardsAll ? (C.wards === D.FIXED.wards ? 'ok' : 'warn') : '');
  if (C.fac_tot !== null && C.lfacAll) tl('lfac', C.lfac === C.fac_tot ? '✓ Facilities by LGA add up to the total (' + fmt(C.fac_tot) + ').' : '! Facilities by LGA add up to ' + fmt(C.lfac) + ', not ' + fmt(C.fac_tot) + '. Warning only.', C.lfac === C.fac_tot ? 'ok' : 'warn');
  else tl('lfac', '', '');
  $('#side .prog b') && ($('#side .prog b').textContent = (S.role === 'mda' ? Math.round(visibleSections().reduce((a, s) => a + secProgress(s.id), 0) / Math.max(visibleSections().length, 1)) : overall()) + '%');
}
function refreshNav() { const y = $('#side').scrollTop; $('#side').innerHTML = navHtml(); $('#side').scrollTop = y; }

/* ---------- Actions ---------- */
function log(what) { S.hist.push({ at: stamp(), who: S.role === 'mda' ? S.invites[0].name + ' (MDA)' : ROLES[S.role].short, what }); }
function notify(to, text) { S.notes.push({ to, at: stamp(), text, read: false }); }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 3200); }
function go(pid, fid) {
  S.page = pid; render(); window.scrollTo(0, 0); $('#main').scrollTop = 0;
  if (fid) { const el = $('#f-' + fid); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('hl'); if (el.focus) el.focus({ preventScroll: true }); setTimeout(() => el.classList.remove('hl'), 2400); } }
}
function savePage(pid) { S.saved[pid] = stamp(); log('Saved ' + PAGE[pid].t); }
function modal(title, html, wide) {
  $('#modal').innerHTML = `<div class="mbox${wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mh"><h3>${esc(title)}</h3><button type="button" class="x" data-act="close" aria-label="Close">×</button></div><div class="mb">${html}</div></div>`;
  $('#modal').hidden = false; const f = $('#modal input, #modal textarea, #modal button'); if (f) f.focus();
}
const closeModal = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; };
function openComments(target, label) {
  const list = S.c.filter(c => c.target === target);
  const kind = target[0] === 'f' ? 'Field' : target[0] === 'p' ? 'Page' : 'Section';
  $('#drawer').innerHTML = `<div class="dh"><div><small>${kind} comments</small><h3>${esc(label)}</h3></div><button type="button" class="x" data-act="dclose" aria-label="Close">×</button></div>
    <ul class="feed">${list.length ? list.map(c => `<li class="${c.kind === 'question' ? 'q' : ''}"><b>${esc(c.who)}</b>${c.kind === 'question' ? ' <span class="tag t-new">Question to NGF</span>' : ''}<p>${esc(c.text)}</p><small>${esc(c.at)}</small></li>`).join('') : '<li class="muted">No comments yet. Anyone on the form can comment, including on pre-filled figures.</li>'}</ul>
    <form class="cform" data-target="${esc(target)}" data-label="${esc(label)}"><textarea name="t" rows="3" placeholder="Write a comment" aria-label="Comment"></textarea><div class="cf-a"><select name="k" aria-label="Comment type"><option value="comment">Comment</option><option value="question">Question to NGF</option></select><button class="btn sm">Post</button></div></form>`;
  $('#drawer').classList.add('on'); const t = $('#drawer textarea'); if (t) t.focus();
}
function addComment(target, label, text, kind) {
  const who = S.role === 'mda' ? S.invites[0].name + ' (MDA)' : ROLES[S.role].short;
  S.c.push({ target, label, text, kind, who, at: stamp(), role: S.role });
  if (kind === 'question') notify('ngf', ST + ' asked a question on ' + label + '.');
}
function dictionary() {
  const rows = Object.values(F);
  const csv = () => ['id,label,section,page,type,filled_by,required,definition_or_rule'].concat(rows.map(f => [f.id, f.label, (SECTIONS.find(s => s.id === f.sec) || {}).name, (PAGE[f.page] || {}).t, f.type, TAGS[f.src], f.req ? 'yes' : 'no', f.tip || ''].map(x => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(','))).join('\n');
  modal('Data dictionary', `<p>Every field in the form, generated from the tool's own definitions. The developer can build from this list.</p>
    <div class="actions"><button type="button" class="btn sm" data-act="copydict">Copy as CSV</button></div>
    <div class="scroll dict"><table class="tbl"><thead><tr><th>Field ID</th><th>Label</th><th>Page</th><th>Type</th><th>Filled by</th><th>Required</th><th>Definition or rule</th></tr></thead><tbody>
    ${rows.map(f => `<tr><td><code>${esc(f.id)}</code></td><td>${esc(f.label)}</td><td>${esc((PAGE[f.page] || {}).t || '')}</td><td>${esc(f.type)}</td><td>${TAGS[f.src]}</td><td>${f.req ? 'Yes' : 'No'}</td><td>${esc(f.tip || '')}</td></tr>`).join('')}</tbody></table></div>`, true);
  dictionary.csv = csv;
}
function copyText(t, ok) { try { navigator.clipboard.writeText(t).then(() => toast(ok), () => toast('Copy was blocked by the browser.')); } catch (e) { toast('Copy was blocked by the browser.'); } }
function submissionCsv() {
  return ['field_id,label,value,filled_by'].concat(Object.values(F).filter(f => f.src !== 'calc').map(f => [f.id, f.label, shown(f.id), TAGS[f.src]].map(x => '"' + String(x).replace(/"/g, '""') + '"').join(','))).join('\n');
}
function fillSample(scope) {
  Object.values(F).forEach(f => { if (f.sample !== undefined && (scope === 'all' || f.page === S.page) && (S.role !== 'mda' || mdaSections().includes(f.sec))) S.v[f.id] = f.sample; });
}
function demoFill() {
  Object.values(F).forEach(f => {
    if (!required(f) || filled(f.id) || !editable(f.id)) return;
    if (f.type === 'check') S.v[f.id] = true;
    else if (f.type === 'sel') S.v[f.id] = f.id.startsWith('sc_') ? 'Not met' : f.opts[0];
    else if (f.type === 'year') S.v[f.id] = 2026;
    else if (f.sample !== undefined) S.v[f.id] = f.sample;
  });
}
function lgaPicker(id) {
  const cur = new Set(S.v[id] || []);
  modal('LGAs covered', `<label class="chk all"><input type="checkbox" data-lgall${cur.size === D.LGAS.length ? ' checked' : ''}><span>All ${D.LGAS.length} LGAs</span></label>
    <div class="lgagrid">${D.LGAS.map(l => `<label class="chk"><input type="checkbox" value="${l.id}"${cur.has(l.id) ? ' checked' : ''}><span>${esc(l.name)}</span></label>`).join('')}</div>
    <div class="actions"><button type="button" class="btn" data-act="lgasave" data-id="${id}">Save LGAs</button></div>`);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'gopage') go(b.dataset.pid);
  else if (a === 'gosec') go(SECTIONS.find(s => s.id === b.dataset.sec).pages[0].id);
  else if (a === 'goto') { S.showMiss = true; go(b.dataset.pid, b.dataset.fid); }
  else if (a === 'save') { savePage(S.page); refreshNav(); toast('Saved: ' + PAGE[S.page].t + '. You can come back to it at any time.'); }
  else if (a === 'next') { if (PAGE[S.page] && canEditSec(PAGE[S.page].sec)) { savePage(S.page); toast('Saved: ' + PAGE[S.page].t); } go(b.dataset.pid); }
  else if (a === 'cmt') openComments(b.dataset.target, b.dataset.label || b.dataset.target);
  else if (a === 'dclose') $('#drawer').classList.remove('on');
  else if (a === 'close') closeModal();
  else if (a === 'doc') modal('Validation document', `<p><b>${esc(b.dataset.name)}</b></p><p>In the live tool the document opens here so the state can check it and comment. This demo stores only the file name.</p>`);
  else if (a === 'lgas') lgaPicker(b.dataset.id);
  else if (a === 'lgasave') { S.v[b.dataset.id] = $$('#modal .lgagrid input:checked').map(i => i.value); closeModal(); render(); }
  else if (a === 'addrow') { b.dataset.kind === 'fl' ? addFlag() : addPartner(); render(); }
  else if (a === 'delrow') { const k = b.dataset.k, kind = b.dataset.kind; S.rows[kind] = S.rows[kind].filter(r => r.k !== k); unreg((kind === 'fl' ? 'fl_' : 'pr_') + k + '_', kind === 'fl' ? 'p18' : 'p19'); render(); }
  else if (a === 'allsec') { $('#side').classList.toggle('all'); refreshNav(); }
  else if (a === 'dict') dictionary();
  else if (a === 'copydict') copyText(dictionary.csv(), 'Data dictionary copied as CSV.');
  else if (a === 'copycsv') copyText(submissionCsv(), 'Submission copied as CSV.');
  else if (a === 'video') toast('Demo only: the walkthrough video will be recorded for launch.');
  else if (a === 'contact') modal('Contact NGF', '<p>NGF Secretariat Health Team</p><p>Email: Info@ngf.org.ng<br>Phone: +234 (0) 92920025 and +234 (0) 92920026<br>51, Lake Chad Crescent, Maitama, Abuja, Federal Capital Territory, Nigeria</p>');
  else if (a === 'ask') { const f = $('.pcom .cform'); if (f) { f.k.value = 'question'; f.t.focus(); f.t.placeholder = 'Type your question to NGF'; } }
  else if (a === 'submit') {
    if (checks().E.length) return;
    const first = S.status === 'draft';
    S.status = 'submitted'; SECTIONS.forEach(s => { if ((S.appr[s.id] || {}).st === 'returned') delete S.appr[s.id]; });
    log(first ? 'Submitted the form to the Commissioner' : 'Resubmitted the form to the Commissioner');
    notify('hch', ST + ' DHPRS has ' + (first ? 'submitted' : 'resubmitted') + ' the SHP 2027 form for your approval.');
    notify('ngf', ST + ' has ' + (first ? 'submitted' : 'resubmitted') + ' to the Commissioner (early alert, Claude recommendation).');
    render();
    modal('Submitted', '<p class="big">The data you have submitted will be sent to the Honourable Commissioner for Health for approval.</p><p class="muted">The form is now locked. You will be notified if the Commissioner returns it with comments.</p>');
  }
  else if (a === 'demofill') { demoFill(); render(); toast('Demo placeholders added. Text over 300 characters and the IHVN LGA still need you.'); }
  else if (a === 'mdareturn') { const sec = b.dataset.sec; S.mdaDone[sec] = true; log('Returned ' + SECTIONS.find(s => s.id === sec).name + ' to the DHPRS'); notify('dhprs', S.invites[0].name + ' returned ' + SECTIONS.find(s => s.id === sec).name + '.'); render(); toast('Section returned to the DHPRS.'); }
  else if (a === 'apsec') { S.appr[b.dataset.sec] = { st: 'approved' }; log('Approved ' + SECTIONS.find(s => s.id === b.dataset.sec).name); render(); }
  else if (a === 'retsec') { const sec = b.dataset.sec; modal('Return with comments', `<p>Tell the DHPRS what needs to change in <b>${esc(SECTIONS.find(s => s.id === sec).name)}</b>.</p><textarea id="retnote" rows="4" class="in" aria-label="Comment for the DHPRS"></textarea><div class="actions"><button type="button" class="btn" data-act="retgo" data-sec="${sec}">Return to the DHPRS</button></div>`); }
  else if (a === 'retgo') {
    const note = $('#retnote').value.trim(); if (!note) { $('#retnote').classList.add('miss'); return; }
    const sec = b.dataset.sec, nm = SECTIONS.find(s => s.id === sec).name;
    S.appr[sec] = { st: 'returned', note }; S.status = 'returned';
    S.c.push({ target: 's:' + sec, label: nm, text: note, kind: 'comment', who: 'Commissioner', at: stamp(), role: 'hch' });
    log('Returned ' + nm + ' to the DHPRS with comments'); notify('dhprs', 'The Commissioner returned ' + nm + ': "' + note + '"'); notify('ngf', ST + ': the Commissioner returned ' + nm + ' to the DHPRS.');
    closeModal(); render();
  }
  else if (a === 'final') { S.status = 'approved'; log('Gave final approval'); notify('ngf', ST + ' State: final approval given by the Honourable Commissioner for Health.'); notify('dhprs', 'The Commissioner has approved the SHP 2027 form.'); render(); toast('Final approval given. NGF has been notified.'); }
  else if (a === 'remind') toast('Demo only: no reminder is sent. The live tool sends them automatically before the deadline.');
  else if (a === 'reopen') { S.status = 'draft'; S.appr = {}; log('Reopened the form at the state\'s request'); notify('dhprs', 'NGF has reopened your form.'); render(); toast('Form reopened. The change is recorded in the version history.'); }
  else if (a === 'aidraft') toast('Demo only: AI drafting is specified for the developer and not built here.');
  else if (a === 'invite') inviteModal();
  else if (a === 'sendinv') {
    const m = $('#modal'), nm = m.querySelector('#iv-n').value.trim(), em = m.querySelector('#iv-e').value.trim(), md = m.querySelector('#iv-m').value.trim(), secs = $$('#modal .ivs input:checked').map(i => i.value);
    if (!nm || !em || !md || !secs.length) { toast('Add a name, email, MDA and at least one section.'); return; }
    S.invites.push({ name: nm, email: em, mda: md, sections: secs, at: stamp() }); log('Invited ' + nm + ' (' + md + ')'); inviteModal(); toast('Demo only: no email is sent. The live tool sends a guest login link.');
  }
  else if (a === 'reopenmda') { S.mdaDone = {}; log('Reopened sections for the MDA officer'); inviteModal(); render(); }
  else if (a === 'bell') { const mine = S.notes.filter(n => n.to === S.role); mine.forEach(n => { n.read = true; }); modal('Notifications', mine.length ? `<ul class="feed">${mine.slice().reverse().map(n => `<li>${esc(n.text)} <small>${esc(n.at)}</small></li>`).join('')}</ul>` : '<p class="muted">No notifications.</p>'); render(); }
  else if (a === 'sample') { fillSample(b.dataset.scope); render(); toast(b.dataset.scope === 'all' ? 'Abia 2026 sample figures filled in every section you can edit.' : 'Abia 2026 sample figures filled on this page.'); }
  else if (a === 'reset') { resetAll(true); S.page = startPage(); render(); toast('Demo reset to the start.'); }
  else if (a === 'logout') { $('#app').hidden = true; $('#login').hidden = false; }
});
document.addEventListener('click', e => { const r = e.target.closest('#demo [data-role]'); if (r) { switchRole(r.dataset.role); } });

function inviteModal() {
  modal('MDA officers', `<p>Invite officers from other MDAs to fill specific sections. Each gets a guest login limited to those sections and returns them to you.</p>
    <div class="scroll"><table class="tbl"><thead><tr><th>Officer</th><th>MDA</th><th>Sections</th><th>Status</th></tr></thead><tbody>
    ${S.invites.map((v, i) => `<tr><td>${esc(v.name)}<br><small>${esc(v.email)}</small></td><td>${esc(v.mda)}</td><td>${v.sections.map(s => esc(SECTIONS.find(x => x.id === s).name)).join(', ')}</td><td>${i === 0 && v.sections.some(s => S.mdaDone[s]) ? 'Returned <button type="button" class="lnk" data-act="reopenmda">Send back</button>' : 'Invited ' + esc(v.at)}</td></tr>`).join('')}</tbody></table></div>
    <h4>Invite another officer</h4><div class="ivf"><input id="iv-n" class="in" placeholder="Officer's name" aria-label="Officer's name"><input id="iv-e" class="in" placeholder="Email" aria-label="Email"><input id="iv-m" class="in" placeholder="MDA, for example State Health Insurance Agency" aria-label="MDA"></div>
    <div class="ivs">${SECTIONS.map(s => `<label class="chk"><input type="checkbox" value="${s.id}"><span>${esc(s.name)}</span></label>`).join('')}</div>
    <div class="actions"><button type="button" class="btn" data-act="sendinv">Send invitation</button></div><p class="note">The demo signs the MDA role in as the first officer on this list.</p>`, true);
}

document.addEventListener('change', e => {
  if (e.target.matches('[data-lgall]')) { $$('#modal .lgagrid input').forEach(i => { i.checked = e.target.checked; }); return; }
  const id = e.target.dataset && e.target.dataset.f; if (!id || !F[id]) return;
  const f = F[id];
  if (f.type === 'check') S.v[id] = e.target.checked;
  else if (f.type === 'file') { const file = e.target.files && e.target.files[0]; if (file) { S.v[id] = file.name; log('Uploaded ' + file.name + ' for ' + f.label); } render(); return; }
  else if (f.type === 'sel' || f.type === 'area') { S.v[id] = e.target.value; if (f.type === 'area' || f.page === 'p18' || id.startsWith('sc_')) { render(); return; } }
  else if (f.type === 'partner') { S.v[id] = e.target.value; render(); return; }
  e.target.classList.remove('miss'); const lab2 = e.target.closest('.chk'); if (lab2) lab2.classList.remove('miss');
  recompute(); refreshNav();
});
document.addEventListener('input', e => {
  const id = e.target.dataset && e.target.dataset.f; if (!id || !F[id]) return;
  const f = F[id];
  if (f.type === 'int' || f.type === 'year') {
    const clean = e.target.value.replace(f.type === 'int' ? /[^\d,]/g : /\D/g, '');
    if (clean !== e.target.value) e.target.value = clean;
    const n = clean.replace(/,/g, '');
    S.v[id] = n === '' ? undefined : Number(n);
  } else if (f.type === 'text' || f.type === 'long') {
    S.v[id] = e.target.value;
    if (f.type === 'long') { const c = $(`[data-cnt="${id}"]`), len = e.target.value.length; if (c) { c.textContent = len + ' / ' + LIMIT; c.classList.toggle('over', len > LIMIT); } }
  } else return;
  if (filled(id)) e.target.classList.remove('miss');
  recompute(); refreshNav();
});
document.addEventListener('focusout', e => { const id = e.target.dataset && e.target.dataset.f; if (id && F[id] && F[id].type === 'int') e.target.value = fmt(S.v[id]); });
document.addEventListener('submit', e => {
  const f = e.target.closest('.cform'); if (!f) return; e.preventDefault();
  const t = f.t.value.trim(); if (!t) return;
  addComment(f.dataset.target, f.dataset.label, t, f.k.value);
  const inDrawer = !!f.closest('#drawer');
  render(); if (inDrawer) openComments(f.dataset.target, f.dataset.label);
  toast(f.k.value === 'question' ? 'Question sent to NGF.' : 'Comment posted.');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#drawer').classList.remove('on'); } });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

/* Tooltips */
const tipBox = $('#tipbox');
function showTip(el) { const r = el.getBoundingClientRect(); tipBox.textContent = el.dataset.tip; tipBox.hidden = false;
  const w = tipBox.offsetWidth; tipBox.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  const top = r.top - tipBox.offsetHeight - 8; tipBox.style.top = (top < 8 ? r.bottom + 8 : top) + 'px'; }
document.addEventListener('mouseover', e => { const t = e.target.closest('.tip'); if (t) showTip(t); });
document.addEventListener('mouseout', e => { if (e.target.closest('.tip')) tipBox.hidden = true; });
document.addEventListener('focusin', e => { const t = e.target.closest('.tip'); if (t) showTip(t); else tipBox.hidden = true; });

/* Login and roles */
const startPage = () => ({ dhprs: 'p1', mda: (visibleSections()[0] || SECTIONS[0]).pages[0].id, hch: 'review', ngf: 'dash' })[S.role];
function switchRole(role) { S.role = role; S.page = startPage(); $('#drawer').classList.remove('on'); closeModal(); render(); toast('Signed in as ' + ROLES[role].name + '.'); }
$$('#login [data-pick]').forEach(b => b.addEventListener('click', () => {
  $$('#login [data-pick]').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true');
  $('#lg-email').value = ROLES[b.dataset.pick].email; $('#lg-pass').value = 'demo1234'; $('#login').dataset.role = b.dataset.pick;
}));
$('#lg-form').addEventListener('submit', e => {
  e.preventDefault(); const role = $('#login').dataset.role || 'dhprs';
  $('#login').hidden = true; $('#app').hidden = false; S.role = role; S.page = startPage(); render();
});
$('#lg-forgot').addEventListener('click', () => toast('Demo only: password reset is handled by the live tool.'));

resetAll(false);
const dl = document.createElement('datalist'); dl.id = 'partners'; dl.innerHTML = D.PARTNERS.map(p => `<option value="${esc(p)}">`).join(''); document.body.appendChild(dl);
}
