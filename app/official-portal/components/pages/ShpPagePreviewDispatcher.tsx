"use client";

import React from "react";
import Page1StateOverview from "./Page1StateOverview";
import Page2LgaPopulation from "./Page2LgaPopulation";
import Page3FacilitiesDistribution from "./Page3FacilitiesDistribution";
import Page4FacilitiesLga from "./Page4FacilitiesLga";
import Page5ServiceProvision from "./Page5ServiceProvision";
import Page6HumanResource from "./Page6HumanResource";
import Page7TrainingInstitutions from "./Page7TrainingInstitutions";
import Page8HealthBudget from "./Page8HealthBudget";
import Page9SpendingProgrammes from "./Page9SpendingProgrammes";
import ScorecardPageView from "./ScorecardPageView";
import Page16ServiceUtilization from "./Page16ServiceUtilization";
import Page17HealthOutcomes from "./Page17HealthOutcomes";
import Page18FlagshipProjects from "./Page18FlagshipProjects";
import Page19PartnersMapping from "./Page19PartnersMapping";

export default function ShpPagePreviewDispatcher({ pid }: { pid: string }) {
  if (pid === "p1") return <Page1StateOverview preview />;
  if (pid === "p2") return <Page2LgaPopulation preview />;
  if (pid === "p3") return <Page3FacilitiesDistribution preview />;
  if (pid === "p4") return <Page4FacilitiesLga preview />;
  if (pid === "p5") return <Page5ServiceProvision preview />;
  if (pid === "p6") return <Page6HumanResource preview />;
  if (pid === "p7") return <Page7TrainingInstitutions preview />;
  if (pid === "p8") return <Page8HealthBudget preview />;
  if (pid === "p9") return <Page9SpendingProgrammes preview />;
  if (pid.startsWith("sc_")) return <ScorecardPageView scId={pid.slice(3)} preview />;
  if (pid === "p16") return <Page16ServiceUtilization preview />;
  if (pid === "p17") return <Page17HealthOutcomes preview />;
  if (pid === "p18") return <Page18FlagshipProjects preview />;
  if (pid === "p19") return <Page19PartnersMapping preview />;
  return null;
}
