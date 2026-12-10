"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Toaster } from "react-hot-toast";
// @ts-ignore
import State from "naija-state-local-government";
import "leaflet/dist/leaflet.css";

import Topbar from "../components/Topbar";
import {
  TopbarFiltersProvider,
  useTopbarFilters,
} from "../context/TopbarFiltersContext";
import { Endpoints, httpClient } from "../api-client/src";
import Sidebar from "../components/Sidebar";

const stateLogos: Record<string, string> = {
  Abia: "/map/NGAB.svg",
  Adamawa: "/map/NGAD.svg",
  "Akwa Ibom": "/map/NGAK.svg",
  Anambra: "/map/NGAN.svg",
  Bauchi: "/map/NGBA.svg",
  Bayelsa: "/map/NGBY.svg",
  Benue: "/map/NGBE.svg",
  Borno: "/map/NGBR.svg",
  "Cross River": "/map/NGRI.svg",
  Delta: "/map/NGDE.svg",
  Ebonyi: "/map/NGEB.svg",
  Edo: "/map/NGED.svg",
  Ekiti: "/map/NGEK.svg",
  Enugu: "/map/NGEN.svg",
  Gombe: "/map/NGGO.svg",
  Imo: "/map/NGIM.svg",
  Jigawa: "/map/NGJI.svg",
  Kaduna: "/map/NGKD.svg",
  Kano: "/map/NGKN.svg",
  Katsina: "/map/NGKT.svg",
  Kebbi: "/map/NGKE.svg",
  Kogi: "/map/NGKO.svg",
  Kwara: "/map/NGKW.svg",
  Lagos: "/map/NGLA.svg",
  Nassarawa: "/map/NGNA.svg",
  Nasarawa: "/map/NGNA.svg",
  Niger: "/map/NGNI.svg",
  Ogun: "/map/NGOG.svg",
  Ondo: "/map/NGON.svg",
  Osun: "/map/NGOS.svg",
  Oyo: "/map/NGOY.svg",
  Plateau: "/map/NGPL.svg",
  Rivers: "/map/NGRI.svg",
  Sokoto: "/map/NGSO.svg",
  Taraba: "/map/NGTA.svg",
  Yobe: "/map/NGYO.svg",
  Zamfara: "/map/NGZA.svg",
  "Federal Capital Territory": "/map/NGFC.svg",
};

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const verifyCookieSession = async () => {
      try {
        const profile = await httpClient.get<Record<string, any>>(
          Endpoints.auth.profile,
        );
        if (!active) return;
        sessionStorage.setItem("user", JSON.stringify(profile));
      } catch {
        if (!active) return;
        sessionStorage.clear();
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/");
      }
    };
    void verifyCookieSession();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = () => {
    void httpClient.post(Endpoints.auth.logout, {}).catch(() => null);
    if (typeof window !== "undefined") {
      sessionStorage.clear();
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    router.replace("/");
  };

  const sidebarWidth = collapsed ? 80 : 256;

  return (
    <>
      <Toaster position="top-right" />

      <div
        className="relative flex min-h-screen ngf-ambient-bg transition-all duration-300 ease-in-out overflow-x-clip"
        style={{ "--sidebar-width": `${sidebarWidth}px` } as any}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -top-24 left-[22%] h-80 w-80 rounded-full bg-[#017F01]/12 blur-3xl" />
          <div className="absolute top-[25%] right-[6%] h-96 w-96 rounded-full bg-[#F6DE9C]/40 blur-3xl" />
          <div className="absolute -bottom-24 left-[45%] h-80 w-80 rounded-full bg-[#0B3D17]/10 blur-3xl" />
        </div>
        <TopbarFiltersProvider>
          <div
            aria-label="sidebar-wrapper"
            className={`
              fixed left-0 top-0 h-full z-20 transition-all duration-300
              ${mobileOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0
            `}
            style={{ width: sidebarWidth }}
          >
            <Sidebar
              collapsed={collapsed}
              setCollapsed={setCollapsed}
              mobileOpen={mobileOpen}
              setMobileOpen={setMobileOpen}
            />
          </div>

          <div
            className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${
              collapsed ? "md:ml-20" : "md:ml-64"
            }`}
          >
            <TopbarWithFilters
              collapsed={collapsed}
              onToggleSidebar={() => setMobileOpen((o) => !o)}
              onLogout={handleLogout}
            />
            <main className="p-4 sm:p-6">{children}</main>
          </div>
        </TopbarFiltersProvider>
      </div>
    </>
  );
}

function TopbarWithFilters({
  collapsed,
  onToggleSidebar,
  onLogout,
}: {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onLogout: () => void;
}) {
  const { setSelectedState, setSelectedYear } = useTopbarFilters();

  return (
    <Topbar
      collapsed={collapsed}
      headerHeight="h-38"
      logos={stateLogos}
      state={State.states()}
      onToggleSidebar={onToggleSidebar}
      onLogout={onLogout}
      onStateChange={setSelectedState}
      onYearChange={setSelectedYear}
      showLogout={false}
    />
  );
}
