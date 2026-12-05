"use client";

import ShpSectionPageShell from "../../components/pages/ShpSectionPageShell";
import ScorecardPageView from "../../components/pages/ScorecardPageView";

export default function ScorecardPhcLeadershipRoute() {
  return (
    <ShpSectionPageShell pid="sc_ph">
      <ScorecardPageView scId="ph" />
    </ShpSectionPageShell>
  );
}
