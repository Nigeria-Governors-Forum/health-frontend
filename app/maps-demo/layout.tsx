import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Map Components Demo",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MapsDemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
