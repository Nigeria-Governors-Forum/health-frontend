"use client";

import React, { useState } from "react";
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (loading || !user) {
    return (
      <div className="min-h-screen ngf-ambient-bg flex items-center justify-center p-6">
        <div className="ngf-glass-panel rounded-2xl px-8 py-6 text-center space-y-2">
          <div className="w-8 h-8 rounded-full border-[3px] border-[#017F01]/25 border-t-[#017F01] animate-spin mx-auto" />
          <p className="text-sm font-bold text-[#0B3D17]">
            Verifying your official session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen ngf-ambient-bg text-[#142219] overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-24 left-[18%] h-80 w-80 rounded-full bg-[#017F01]/12 blur-3xl" />
        <div className="absolute top-[28%] right-[6%] h-96 w-96 rounded-full bg-[#F6DE9C]/45 blur-3xl" />
        <div className="absolute -bottom-24 left-[42%] h-80 w-80 rounded-full bg-[#0B3D17]/10 blur-3xl" />
      </div>

      <OfficialTopbar />
      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-64px)]">
        <OfficialSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        />
        <main className="flex-1 min-w-0 p-3.5 pr-14 sm:p-6 sm:pr-16 lg:p-8 lg:pr-20 pb-24 max-w-[1260px] w-full">
          {children}
        </main>
      </div>
      <ShpOverlays />
    </div>
  );
}

export default function OfficialPortalClientShell({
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
