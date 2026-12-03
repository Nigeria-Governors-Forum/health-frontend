import { canonicalLgaKey, lgaNamesMatch, normalizeStateName, slugify } from "./slugs";

/** Properties on `nigeria-lgas.geo.json` (GADM-style export). */
export interface NigeriaLGAFeatureProperties {
  NAME_1: string;
  NAME_2: string;
  ID_0?: string;
  COUNTRY?: string;
  ID_2?: string;
  [key: string]: unknown;
}

export interface NigeriaLGAFeature {
  type: "Feature";
  properties: NigeriaLGAFeatureProperties;
  geometry: GeoJSON.MultiPolygon | GeoJSON.Polygon;
}

export interface NigeriaLGAFeatureCollection {
  type: "FeatureCollection";
  features: NigeriaLGAFeature[];
}

/** Slug for the parent state (must match `stateSlug` on the component). */
export function stateSlugFromLGAProps(props: NigeriaLGAFeatureProperties): string {
  return normalizeStateName(props.NAME_1);
}

/**
 * Key for `lgaColors` / `lgaValues`: slugified LGA name (`NAME_2`),
 * e.g. `"Aba North"` -> `"aba-north"`.
 */
export function lgaKeyFromName(lgaName: string): string {
  return slugify(lgaName);
}

/**
 * Looks up a record from a list of LGA items matching a hovered/selected map
 * feature `{ name, key }`, tolerant of hyphen vs space, CamelCase, and GADM truncations.
 */
export function findMatchingLgaItem<T>(
  items: T[],
  getName: (item: T) => string | undefined | null,
  hovered: { name: string; key: string },
): T | undefined {
  const targetCanon = canonicalLgaKey(hovered.name || hovered.key);
  // Prefer exact slug or canonical match first before falling back to prefix match
  const exact = items.find((item) => {
    const raw = getName(item);
    if (!raw) return false;
    return slugify(raw) === hovered.key || canonicalLgaKey(raw) === targetCanon;
  });
  if (exact) return exact;

  return items.find((item) => {
    const raw = getName(item);
    return lgaNamesMatch(raw, hovered.name || hovered.key);
  });
}
