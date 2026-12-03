import type { Metadata } from "next";
import { SITE_CONFIG } from "../lib/site";

export const metadata: Metadata = {
  title: SITE_CONFIG.officialPortalTitle,
  description: SITE_CONFIG.officialPortalDescription,
  alternates: {
    canonical: "/official-login",
  },
  openGraph: {
    title: `${SITE_CONFIG.officialPortalTitle} | ${SITE_CONFIG.name}`,
    description: SITE_CONFIG.officialPortalDescription,
    url: "/official-login",
    images: [
      {
        url: "/images/ngf-meeting.jpg",
        width: 1200,
        height: 630,
        alt: "Nigeria Governors' Forum State Health Profile Official Portal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.officialPortalTitle} | ${SITE_CONFIG.name}`,
    description: SITE_CONFIG.officialPortalDescription,
    images: ["/images/ngf-meeting.jpg"],
  },
};

export default function OfficialLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
