"use client";

import ShpSectionPageShell from "../../components/pages/ShpSectionPageShell";
import ScorecardPageView from "../../components/pages/ScorecardPageView";

export default function ScorecardHealthSecurityRoute() {
  return (
    <ShpSectionPageShell pid="sc_hs">
      <ScorecardPageView scId="hs" />
    </ShpSectionPageShell>
  );
}
