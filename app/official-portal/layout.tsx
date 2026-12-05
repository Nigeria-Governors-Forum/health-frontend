"use client";

import React from "react";
import { Toaster } from "react-hot-toast";
import {
  OfficialPortalProvider,
  useOfficialPortal,
} from "./context/OfficialPortalContext";
import OfficialTopbar from "./components/OfficialTopbar";
import OfficialSidebar from "./components/OfficialSidebar";
import ShpOverlays from "./components/ShpOverlays";

function OfficialPortalShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useOfficialPortal();

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F8F2] text-[#0B3D17] font-semibold">
        Verifying your official session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F8F2] text-[#1C2421]">
      <OfficialTopbar />
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] min-h-[calc(100vh-64px)]">
        <OfficialSidebar />
        <main className="p-3.5 pr-14 sm:p-6 sm:pr-16 lg:p-8 lg:pr-20 pb-24 max-w-[1240px] w-full">
          {children}
        </main>
      </div>
      <ShpOverlays />
    </div>
  );
}

export default function OfficialPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Toaster position="top-right" />
      <OfficialPortalProvider>
        <OfficialPortalShell>{children}</OfficialPortalShell>
      </OfficialPortalProvider>
    </>
  );
}
