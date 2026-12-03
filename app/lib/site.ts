/**
 * Central SEO and site configuration shared across App Router metadata,
 * OpenGraph tags, robots rules, sitemap generation, and the web manifest.
 */
export const SITE_CONFIG = {
  name: "NGF Health Desk",
  shortName: "NGF Health Desk",
  organizationName: "Nigeria Governors' Forum (NGF)",
  titleDefault:
    "NGF Health Desk | Nigeria State Health Profile & Analytics Portal",
  titleTemplate: "%s | NGF Health Desk",
  description:
    "Official Nigeria Governors' Forum (NGF) Health Desk platform for state-by-state health financing, human resources for health, facility capacity, service coverage, insurance, and health security analytics.",
  officialPortalTitle: "Official State Health Profile Portal — Sign In",
  officialPortalDescription:
    "Sign in to the Nigeria Governors' Forum State Health Profile data collection, verification, and commissioner approval portal.",
  keywords: [
    "Nigeria Governors' Forum",
    "NGF Health Desk",
    "State Health Profile",
    "Nigeria Health Dashboard",
    "Nigerian Healthcare Analytics",
    "Health Financing Nigeria",
    "Abuja Declaration 15%",
    "Primary Health Care Nigeria",
    "Human Resources for Health Nigeria",
    "Universal Health Coverage Nigeria",
    "Health Insurance Coverage Nigeria",
    "State Ministry of Health",
  ],
  locale: "en_NG",
  themeColor: "#0B3D17",
  backgroundColor: "#F6FAF5",
  ogImage: "/cover.png",
  logoPath: "/images/ngf-logo.png",
  iconPath: "/logo.png",
} as const;

export function getSiteUrl(): URL {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    process.env.RENDER_EXTERNAL_URL?.trim() ||
    "https://health.ngf.org.ng";

  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(normalized);
  } catch {
    return new URL("https://health.ngf.org.ng");
  }
}
