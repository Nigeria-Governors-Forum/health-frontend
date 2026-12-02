"use client";

import ShpSectionPageShell from "../../components/pages/ShpSectionPageShell";
import ScorecardPageView from "../../components/pages/ScorecardPageView";

export default function ScorecardNutritionRoute() {
  return (
    <ShpSectionPageShell pid="sc_nu">
      <ScorecardPageView scId="nu" />
    </ShpSectionPageShell>
  );
}
