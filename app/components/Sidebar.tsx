"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaTachometerAlt,
  FaChevronLeft,
  FaChevronRight,
  FaMoneyCheck,
  FaSignOutAlt,
  FaTimes,
  FaChevronDown,
  FaLock,
} from "react-icons/fa";
import { usePathname } from "next/navigation";
import { useTopbarFilters } from "../context/TopbarFiltersContext";

const cn = (...classes: (string | undefined | false)[]) =>
  classes.filter(Boolean).join(" ");

export interface NavItem {
  href?: string;
  icon: React.ReactNode;
  label: string;
  roles: string[];
  children?: NavItem[]; // ✅ add nested items
}

export const HealthIcon: any = "/svg/healthIcon.svg";
export const AgricIcon: any = "/svg/agricIcon.svg";
export const EducationIcon: any = "/svg/eduIcon.svg";

export const navItem: NavItem[] = [
  {
    label: "Health",
    icon: HealthIcon,
    roles: ["user", "ngf", "h-admin", "s-admin"],
    children: [
      {
        href: "/dashboard/",
        icon: <FaTachometerAlt />,
        label: "Dashboard",
        roles: ["user", "ngf", "h-admin", "s-admin"],
      },
      {
        href: "/dashboard/demography",
        icon: <FaMoneyCheck />,
        label: "Demography",
        roles: ["user", "h-admin", "s-admin"],
      },
      {
        href: "/dashboard/health-facilities",
        icon: <FaMoneyCheck />,
        label: "Health Facilities",
        roles: ["user", "h-admin", "s-admin"],
      },
      // {
      //   href: "/dashboard/zonal-health-facilities",
      //   icon: <FaMoneyCheck />,
      //   label: "Zonal Health Facilities",
      //   roles: ["user", "h-admin", "s-admin"],
      // },
      {
        href: "/dashboard/human-resource",
        icon: <FaMoneyCheck />,
        label: "Human Resource",
        roles: ["user", "h-admin", "s-admin"],
      },
      {
        href: "/dashboard/health-insurance",
        icon: <FaMoneyCheck />,
        label: "Health Insurance",
        roles: ["user", "h-admin", "s-admin"],
      },

      {
        href: "/dashboard/health-finance",
        icon: <FaMoneyCheck />,
        label: "Health Finance",
        roles: ["user", "h-admin", "s-admin"],
      },
      {
        href: "/dashboard/score-card",
        icon: <FaMoneyCheck />,
        label: "Score Cards",
        roles: ["user", "h-admin", "s-admin"],
      },
      {
        href: "/dashboard/health-outcomes",
        icon: <FaMoneyCheck />,
        label: "Health Outcomes",
        roles: ["user", "h-admin", "s-admin"],
      },
      // {
      //   href: "/dashboard/flagship-projects",
      //   icon: <FaMoneyCheck />,
      //   label: "Flagship Projects",
      //   roles: ["user", "h-admin", "s-admin"],
      // },
      {
        href: "/dashboard/partners-mapping",
        icon: <FaMoneyCheck />,
        label: "Partners Mapping",
        roles: ["user", "h-admin", "s-admin"],
      },
      // {
      //   href: "/dashboard/africa-map",
      //   icon: <FaGlobeAfrica />,
      //   label: "Africa Map",
      //   roles: ["user", "h-admin", "s-admin"],
      // },

      // {
      //   href: "/dashboard/upload-data",
      //   icon: <FaMoneyCheck />,
      //   label: "Data Upload",
      //   roles: ["h-admin", "s-admin", "s-admin"],
      // },
      {
        href: "/dashboard/register",
        icon: <FaMoneyCheck />,
        label: "Register User",
        roles: ["ngf", "h-admin", "s-admin"],
      },
    ],
  },
  // {
  //   // href: "https://ngf-frontend-agric.vercel.app/",
  //   href: "https://asc.education.gov.ng/dhis/dhis-web-commons/security/login.action",
  //   icon: AgricIcon,
  //   label: "Agriculture",
  //   roles: ["user", "acct", "audit", "h-admin", "s-admin"],
  // },
  // {
  //   href: "https://ngf-frontend-agric.vercel.app/",
  //   icon: EducationIcon,
  //   label: "Education",
  //   roles: ["user", "acct", "audit", "h-admin", "s-admin"],
  // },
  // {
  //   href: "/dashboard/security",
  //   icon: <FaLock />,
  //   label: "Security",
  //   roles: ["user", "h-admin", "s-admin"],
  //   children: [
  //     {
  //       href: "/dashboard/security",
  //       icon: <FaLock />,
  //       label: "Security Dashboard",
  //       roles: ["user", "h-admin", "s-admin"],
  //     },
  //     {
  //       href: "/dashboard/security/upload-data",
  //       icon: <FaMoneyCheck />,
  //       label: "Upload Data",
  //       roles: ["h-admin", "s-admin"],
  //     },
  //   ],
  // },
];

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
  navItems?: NavItem[];
}

const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  navItems = navItem,
}) => {
  // const { showConfirm, setShowConfirm } = useTopbarFilters();

  const [role, setRole] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const pathname = usePathname();
  const { setShowConfirm } = useTopbarFilters();

  const normalizePath = (p: string) => {
    if (!p) return "/";
    return p.replace(/\/+$/, "") || "/";
  };

  useEffect(() => {
    // Replace with real auth lookup
    const user = sessionStorage.getItem("user");
    const parsedUser = JSON.parse(user ?? "{}");
    let userRole = parsedUser.role;
    if (userRole && (userRole.toLowerCase() === "admin" || userRole.toLowerCase() === "administrator")) {
      userRole = "s-admin";
    }
    setRole(userRole);
  }, []);

  const toggleMobile = useCallback(() => {
    setMobileOpen((o: boolean) => !o);
  }, [setMobileOpen]);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, [setMobileOpen]);

  const filteredNav = navItems
    .map((item) => {
      if (item.children) {
        // filter children by role
        const allowedChildren = item.children.filter((child) =>
          child.roles.includes(role!),
        );

        // keep parent only if it has visible children
        if (allowedChildren.length > 0) {
          return { ...item, children: allowedChildren };
        }
        return null;
      }

      // normal single item
      return item.roles.includes(role!) ? item : null;
    })
    .filter(Boolean) as NavItem[];

  const isActive = useCallback(
    (href: string) => {
      if (href === "/dashboard") return pathname === href;
      return pathname.startsWith(href);
    },
    [pathname],
  );

  const handleLogout = useCallback(() => {
    setShowConfirm(true);
  }, []);

  const toggleExpand = (label: string) => {
    setExpanded((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <>
      {/* Sidebar container */}
      <div
        aria-label="Sidebar"
        className={cn(
          "fixed top-0 left-0 h-screen bg-white/82 backdrop-blur-2xl text-[#0B3D17] border-r border-emerald-950/10 shadow-[8px_0_32px_-12px_rgba(11,61,23,0.14)] p-4 z-40 flex flex-col transition-all duration-300",
          collapsed ? "w-20" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0",
        )}
      >
        {/* Collapse toggle (desktop) */}
        <button
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex items-center justify-center absolute top-4 right-[-16px] text-white bg-gradient-to-br from-[#017F01] to-[#0B3D17] border border-white/80 rounded-full w-8 h-8 z-50 shadow-md hover:scale-105 transition cursor-pointer"
        >
          {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </button>

        {/* Logo and Mobile Close Toggle (Fixed at top) */}
        <div className={cn("flex items-center justify-between shrink-0 mb-4", collapsed ? "py-2" : "py-5")}>
          <Image
            src="/logo.png"
            alt="NGF Logo"
            width={collapsed ? 70 : 180}
            height={collapsed ? 70 : 60}
            priority
            className={cn(
              "object-contain transition-all duration-300 h-auto",
              collapsed ? "w-10" : "w-36",
            )}
          />
          {/* Close button inside sidebar for mobile */}
          <button
            onClick={closeMobile}
            className="md:hidden p-2 text-gray-500 hover:text-gray-800 focus:outline-none cursor-pointer"
            aria-label="Close menu"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Scrollable navigation items area */}
        <div className="flex-1 overflow-y-auto space-y-1 pr-1 scrollbar-thin">
          {filteredNav.map((item) => {
            if (item.children && item.children.length > 0) {
              const isActiveChild = item.children.some(
                (child) =>
                  child.href &&
                  (pathname === child.href ||
                    pathname.startsWith(`${child.href}/`)),
              );
              const isOpen = expanded[item.label] ?? isActiveChild;
              return (
                <div key={item.label} className="space-y-1">
                  {/* Parent item */}
                  <button
                    onClick={() => toggleExpand(item.label)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold text-sm hover:bg-gradient-to-r hover:from-[#017F01] hover:to-[#0B5A1D] hover:text-white hover:shadow-xs transition-all cursor-pointer"
                  >
                    <div className="flex items-center space-x-2">
                      {typeof item.icon === "string" ? (
                        <Image
                          src={item.icon}
                          alt={item.label}
                          width={collapsed ? 20 : 24}
                          height={collapsed ? 20 : 24}
                          priority
                          className={cn(
                            "object-contain transition-all duration-300 h-auto text-black brightness-0 hover:invert ",
                            collapsed ? "w-5" : "w-6",
                          )}
                        />
                      ) : (
                        <span>{item.icon as React.ReactNode}</span>
                      )}
                      {!collapsed && <span>{item.label}</span>}
                    </div>
                    {!collapsed && (
                      <span>
                        {isOpen ? <FaChevronDown /> : <FaChevronRight />}
                      </span>
                    )}
                  </button>

                  {/* Children */}
                  {isOpen && !collapsed && (
                    <div className="ml-6 flex flex-col space-y-1">
                      {item.children.map((child) => {
                        if (!child.href) return null;

                        const isActive =
                          pathname === child.href ||
                          pathname.startsWith(child.href + "/");

                        return (
                          <Link
                            key={child.label}
                            href={child.href!}
                            className={`px-3 py-2 rounded-xl text-sm flex items-center space-x-2.5 transition-all hover:bg-[#EEF6EC] hover:text-[#0B3D17] ${
                              isActive
                                ? "bg-gradient-to-r from-[#017F01] to-[#0B5A1D] text-white font-semibold shadow-sm hover:text-white"
                                : "text-[#354E3C]"
                            }`}
                            onClick={closeMobile}
                          >
                            {typeof child.icon === "string" ? (
                              <Image
                                src={child.icon}
                                alt={child.label}
                                width={20}
                                height={20}
                                priority
                                className="object-contain transition-all duration-300 h-auto w-5"
                              />
                            ) : (
                              <span>{child.icon as React.ReactNode}</span>
                            )}
                            <span>{child.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            // Normal single item
            if (!item.href) return null;
            const isActive = pathname === item.href;
            const isExternal = item.href?.startsWith("http");
            return (
              <Link
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                key={item.label}
                href={item.href!}
                className={`px-3 py-2.5 rounded-xl text-sm font-medium flex items-center space-x-2.5 transition-all hover:bg-[#EEF6EC] hover:text-[#0B3D17] ${
                  isActive
                    ? "bg-gradient-to-r from-[#017F01] to-[#0B5A1D] text-white font-semibold shadow-sm hover:text-white"
                    : "text-[#0B3D17]"
                }`}
                onClick={closeMobile}
              >
                {typeof item.icon === "string" ? (
                  <Image
                    src={item.icon}
                    alt={item.label}
                    width={collapsed ? 20 : 24}
                    height={collapsed ? 20 : 24}
                    priority
                    className={cn(
                      "object-contain transition-all duration-300 h-auto",
                      collapsed ? "w-5" : "w-6",
                    )}
                  />
                ) : (
                  <span>{item.icon as React.ReactNode}</span>
                )}
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {/* Footer with logout (Fixed at bottom) */}
        <div className="mt-auto pt-4 border-t border-emerald-950/10 shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer text-[#0B3D17] hover:bg-[#FBE6E3] hover:text-[#C62828] outline-none"
            aria-label="Logout"
          >
            <FaSignOutAlt className="text-xl" />
            {!collapsed && (
              <span className="ml-2 text-sm font-semibold">Logout</span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={closeMobile}
          className="fixed inset-0 bg-[#08240F]/45 backdrop-blur-xs z-30 md:hidden"
        />
      )}

    </>
  );
};

export default Sidebar;
