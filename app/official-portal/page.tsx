"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getPageRoute,
  useOfficialPortal,
} from "./context/OfficialPortalContext";

export default function OfficialPortalIndexPage() {
  const router = useRouter();
  const { user, visibleSections } = useOfficialPortal();

  useEffect(() => {
    if (!user) return;
    const role = user.portalView || user.role;
    const defaultPid =
      role === "hch"
        ? "review"
        : role === "ngf"
          ? "dash"
          : role === "h-admin"
            ? "health-admin"
            : role === "s-admin"
              ? "admin"
              : visibleSections[0]?.pages[0]?.id || "p1";
    router.replace(getPageRoute(defaultPid));
  }, [user, visibleSections, router]);

  return (
    <div className="bg-white rounded-md p-6 shadow-xs text-[#0B3D17] font-semibold text-sm">
      Opening your workspace...
    </div>
  );
}
