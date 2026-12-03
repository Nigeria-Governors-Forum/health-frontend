import type { Metadata, Viewport } from "next";
import {
  Geist,
  Geist_Mono,
  Poppins,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { SITE_CONFIG, getSiteUrl } from "./lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: SITE_CONFIG.themeColor,
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: SITE_CONFIG.name,
  title: {
    default: SITE_CONFIG.titleDefault,
    template: SITE_CONFIG.titleTemplate,
  },
  description: SITE_CONFIG.description,
  keywords: [...SITE_CONFIG.keywords],
  authors: [{ name: SITE_CONFIG.organizationName }],
  creator: SITE_CONFIG.organizationName,
  publisher: SITE_CONFIG.organizationName,
  category: "healthcare",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: SITE_CONFIG.iconPath, type: "image/png" },
      { url: SITE_CONFIG.logoPath, type: "image/png" },
    ],
    apple: [{ url: SITE_CONFIG.iconPath }],
  },
  openGraph: {
    type: "website",
    locale: SITE_CONFIG.locale,
    url: "/",
    siteName: SITE_CONFIG.name,
    title: SITE_CONFIG.titleDefault,
    description: SITE_CONFIG.description,
    images: [
      {
        url: SITE_CONFIG.ogImage,
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.organizationName} Health Desk Portal`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.titleDefault,
    description: SITE_CONFIG.description,
    images: [SITE_CONFIG.ogImage],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: SITE_CONFIG.organizationName,
      url: siteUrl.origin,
      logo: new URL(SITE_CONFIG.logoPath, siteUrl).toString(),
    },
    {
      "@type": "WebApplication",
      name: SITE_CONFIG.name,
      applicationCategory: "GovernmentApplication",
      operatingSystem: "All",
      url: siteUrl.origin,
      description: SITE_CONFIG.description,
      provider: {
        "@type": "Organization",
        name: SITE_CONFIG.organizationName,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${poppins.variable} ${jakartaSans.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
