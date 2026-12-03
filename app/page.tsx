import type { Metadata } from "next";
import HomeLoginClient from "./HomeLoginClient";
import { SITE_CONFIG } from "./lib/site";

export const metadata: Metadata = {
  title: SITE_CONFIG.titleDefault,
  description: SITE_CONFIG.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_CONFIG.titleDefault,
    description: SITE_CONFIG.description,
    url: "/",
  },
};

export default function Home() {
  return <HomeLoginClient />;
}
