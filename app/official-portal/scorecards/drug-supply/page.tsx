"use client";

import ShpSectionPageShell from "../../components/pages/ShpSectionPageShell";
import ScorecardPageView from "../../components/pages/ScorecardPageView";

export default function ScorecardDrugSupplyRoute() {
  return (
    <ShpSectionPageShell pid="sc_ds">
      <ScorecardPageView scId="ds" />
    </ShpSectionPageShell>
  );
}
