import type { Metadata } from "next";
import OfficialPortalClientShell from "./OfficialPortalClientShell";

export const metadata: Metadata = {
  title: "State Health Profile Portal",
  description:
    "Official State Health Profile data entry, verification, and commissioner approval workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OfficialPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OfficialPortalClientShell>{children}</OfficialPortalClientShell>;
}
