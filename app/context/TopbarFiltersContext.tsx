"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { Endpoints, httpClient } from "../api-client/src";

export const formatNumber = (num: number): string => {
  return num.toLocaleString("en-US");
};
interface TopbarFiltersContextType {
  selectedState: string;
  setSelectedState: (state: string) => void;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  selectedZone: string;
  setSelectedZone: (zone: string) => void;
  showConfirm: boolean;
  setShowConfirm: (confirm: boolean) => void;
}

const TopbarFiltersContext = createContext<
  TopbarFiltersContextType | undefined
>(undefined);

export function TopbarFiltersProvider({ children }: { children: ReactNode }) {
  const [selectedState, setSelectedState] = useState("");
  const [selectedZone, setSelectedZone] = useState("");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showConfirm, setShowConfirm] = useState(false);

  const router = useRouter();

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      const cached = sessionStorage.getItem("user");
      if (cached) {
        try {
          const parsedUserProfile = JSON.parse(cached);
          if (parsedUserProfile && Object.keys(parsedUserProfile).length > 0) {
            setSelectedState(parsedUserProfile.state || "");
            return;
          }
        } catch {
          // Fall through to profile check
        }
      }
      try {
        const profile = await httpClient.get<Record<string, any>>(
          Endpoints.auth.profile,
        );
        if (!active) return;
        sessionStorage.setItem("user", JSON.stringify(profile));
        setSelectedState(profile?.state || "");
      } catch {
        if (active) router.push("/");
      }
    };
    void loadProfile();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <TopbarFiltersContext.Provider
      value={{
        selectedState,
        setSelectedState,
        selectedYear,
        setSelectedYear,
        selectedZone,
        setSelectedZone,
        showConfirm,
        setShowConfirm,
      }}
    >
      {children}
    </TopbarFiltersContext.Provider>
  );
}

export function useTopbarFilters() {
  const ctx = useContext(TopbarFiltersContext);
  if (!ctx) {
    throw new Error(
      "useTopbarFilters must be used inside TopbarFiltersProvider"
    );
  }
  return ctx;
}
