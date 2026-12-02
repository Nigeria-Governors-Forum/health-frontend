"use client";

import ShpSectionPageShell from "../../components/pages/ShpSectionPageShell";
import ScorecardPageView from "../../components/pages/ScorecardPageView";

export default function ScorecardHmisRoute() {
  return (
    <ShpSectionPageShell pid="sc_hm">
      <ScorecardPageView scId="hm" />
    </ShpSectionPageShell>
  );
}
