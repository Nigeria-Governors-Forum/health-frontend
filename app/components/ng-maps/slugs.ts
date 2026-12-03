export function slugify(name: string): string {
  return (name || "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Strips punctuation, hyphens, spaces, and common LGA suffixes so names like
 * `"ondo-east"`, `"Ondo East"`, `"AkokoNorthWest"`, and `"Odo0tin"` converge.
 */
function compactLgaToken(name: string): string {
  const cleaned = (name || "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/\b(local\s+government(\s+area)?|l\.?g\.?a\.?|area\s+council)\b/gi, " ")
    .replace(/[^a-z0-9]+/g, "");

  // Fix common zero-for-O OCR typo present in GADM GeoJSON (`Odo0tin` -> `odootin`).
  return cleaned.replace(/([a-z])0([a-z])/g, "$1o$2");
}

/**
 * Maps truncated GADM shapefile `NAME_2` values and known spelling variants
 * in `nigeria-lgas.geo.json` onto a canonical separator-free LGA key.
 */
const LGA_COMPACT_ALIASES: Record<string, string> = {
  // Akwa Ibom
  essienu: "essienudim",
  ikotaba: "ikotabasi",
  ikotekp: "ikotekpene",
  orukana: "orukanam",
  urueoffo: "urueoffongoruko",
  // Anambra
  awkanort: "awkanorth",
  awkasout: "awkasouth",
  nnewinort: "nnewinorth",
  nnewisou: "nnewisouth",
  orumbano: "orumbanorth",
  orumbaso: "orumbasouth",
  // Bauchi
  itasgad: "itasgadau",
  tafawab: "tafawabalewa",
  // Benue
  katsinabenue: "katsinaala",
  konshish: "konshisha",
  vandeiky: "vandeikya",
  // Borno
  askirau: "askirauba",
  maidugur: "maiduguri",
  // Delta
  aniochan: "aniochanorth",
  aniochas: "aniochasouth",
  ethiopee: "ethiopeeast",
  isokonor: "isokonorth",
  isokosou: "isokosouth",
  // Ebonyi
  abakalik: "abakaliki",
  afikpo: "afikponorth",
  afikposo: "afikposouth",
  // Edo
  akokoed: "akokoedo",
  esancent: "esancentral",
  esannort: "esannortheast",
  esansout: "esansoutheast",
  etsakoea: "etsakoeast",
  etsakowe: "etsakowest",
  oredoedo: "oredo",
  orhionmw: "orhionmwon",
  ovianort: "ovianortheast",
  // Ekiti
  ekitieas: "ekitieast",
  // Enugu
  enugusou: "enugusouth",
  igboeti: "igboetiti",
  // FCT
  abujamun: "abujamunicipal",
  amac: "abujamunicipal",
  gwagwala: "gwagwalada",
  // Imo
  abohmba: "abohmbaise",
  ahizumb: "ahiazumbaise",
  ehimemb: "ehimembaise",
  ezinihit: "ezinihitte",
  ezinihittembaise: "ezinihitte",
  ideatono: "ideatonorth",
  ihitteu: "ihitteuboma",
  isialamb: "isialambano",
  ngorokp: "ngorokpala",
  ohajieg: "ohajiegbema",
  // Jigawa
  birninku: "birninkudu",
  kafinhau: "kafinhausa",
  kirikasa: "kirikasamma",
  malammad: "malammadori",
  suletan: "suletankarkar",
  // Kaduna
  birning: "birningwari",
  sabonga: "sabongari",
  zangonka: "zangonkataf",
  // Kano
  dawakink: "dawakinkudu",
  dawakint: "dawakintofa",
  nassaraw: "nasarawa",
  nassarawa: "nasarawa",
  rimingad: "rimingado",
  tundunwada: "tudunwada",
  // Katsina
  dutsinm: "dutsinma",
  katsinak: "katsina",
  // Kebbi
  birninke: "birninkebbi",
  kokobes: "kokobesse",
  // Kogi
  kabbabu: "kabbabunu",
  kotonkar: "kotonkarfe",
  olamabor: "olamaboro",
  // Kwara
  ilorinwe: "ilorinwest",
  // Ondo
  ilajeeseodo: "ilaje",
  // Plateau
  quaanpa: "quaanpan",
  // Rivers
  abuaodu: "abuaodual",
  akukutor: "akukutoru",
  andonio: "andoni",
  asarito: "asaritoru",
  obioakp: "obioakpor",
  ogbaegbe: "ogbaegbemandoni",
};

/**
 * Returns a canonical separator-free LGA key that matches database records
 * against GeoJSON `NAME_2` labels regardless of spaces, hyphens, slashes,
 * CamelCase formatting, or known GeoJSON truncations.
 */
export function canonicalLgaKey(name: string): string {
  const token = compactLgaToken(name);
  if (!token) return "";
  return LGA_COMPACT_ALIASES[token] ?? token;
}

/** Checks whether two LGA names refer to the same LGA. */
export function lgaNamesMatch(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  if (slugify(a) === slugify(b)) return true;
  const ca = canonicalLgaKey(a);
  const cb = canonicalLgaKey(b);
  if (ca && ca === cb) return true;
  if (ca.length >= 6 && cb.length >= 6) {
    return ca.startsWith(cb) || cb.startsWith(ca);
  }
  return false;
}

export const NAME_OVERRIDES: Record<string, string> = {
  fct: "fct",
  "federal capital territory": "fct",
  "abuja federal capital territory": "fct",
  "akwa-ibom": "akwa-ibom",
  "akwa ibom": "akwa-ibom",
  "cross-river": "cross-river",
  "cross river": "cross-river",
  nasarawa: "nasarawa",
  nassarawa: "nasarawa",
};

export function normalizeStateName(name: string): string {
  const key = name.trim().toLowerCase();
  if (NAME_OVERRIDES[key]) return NAME_OVERRIDES[key];
  return slugify(name);
}
