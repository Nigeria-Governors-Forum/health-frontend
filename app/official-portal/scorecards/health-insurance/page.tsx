"use client";

import ShpSectionPageShell from "../../components/pages/ShpSectionPageShell";
import ScorecardPageView from "../../components/pages/ScorecardPageView";

export default function ScorecardHealthInsuranceRoute() {
  return (
    <ShpSectionPageShell pid="sc_hi">
      <ScorecardPageView scId="hi" />
    </ShpSectionPageShell>
  );
}
