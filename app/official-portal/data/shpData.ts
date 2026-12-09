export interface LgaSeed {
  id: string;
  name: string;
  pop: number;
  htr: number;
  fac: number;
}

export interface ServiceSeed {
  id: string;
  group: string;
  label: string;
  sample: number;
  tip: string;
}

export interface CadreSeed {
  id: string;
  name: string;
  sample: number;
}

export interface ScorecardSeed {
  id: string;
  name: string;
  source: string;
  items: Array<[string, "G" | "R"]>;
}

export interface CoverageSeed {
  id: string;
  group: string;
  label: string;
  v: number;
  op?: ">" | "<";
  t?: number;
  unit: "%" | "count";
  src: "DHIS2" | "Survey";
  tip?: string;
}

export interface OutcomeSeed {
  id: string;
  label: string;
  v: number;
  src: "DHIS2" | "Survey";
}

export const SHP_FIXED = {
  year: 1991,
  land: 6320,
  lgas: 17,
  wards: 292,
};

export const SHP_LGAS: LgaSeed[] = (
  [
    ["Aba North", 178319, 4, 58],
    ["Aba South", 703158, 9, 96],
    ["Arochukwu", 282367, 13, 47],
    ["Bende", 318706, 7, 60],
    ["Ikwuano", 228926, 8, 43],
    ["Isiala-Ngwa North", 255040, 1, 60],
    ["Isiala-Ngwa South", 223566, 7, 65],
    ["Isuikwuato", 189856, 12, 43],
    ["Obingwa", 301002, 8, 78],
    ["Ohafia", 406686, 12, 59],
    ["Osisioma Ngwa", 364363, 13, 90],
    ["Ugwunagbo", 137061, 7, 48],
    ["Ukwa East", 97655, 3, 35],
    ["Ukwa West", 146910, 5, 44],
    ["Umuahia North", 366068, 7, 67],
    ["Umuahia South", 229883, 2, 56],
    ["Umu-Nneochi", 271952, 1, 53],
  ] as const
).map((r, i) => ({
  id: "l" + String(i + 1).padStart(2, "0"),
  name: r[0],
  pop: r[1],
  htr: r[2],
  fac: r[3],
}));

export const SHP_SERVICES: ServiceSeed[] = [
  {
    id: "anc",
    group: "Essential services",
    label: "Facilities providing ANC services",
    sample: 894,
    tip: "Antenatal care: care provided to pregnant women before delivery.",
  },
  {
    id: "del",
    group: "Essential services",
    label: "Facilities providing delivery services",
    sample: 894,
    tip: "Facilities where childbirth is attended in the facility.",
  },
  {
    id: "imm",
    group: "Essential services",
    label: "Facilities providing immunisation services",
    sample: 977,
    tip: "Facilities offering routine immunisation.",
  },
  {
    id: "fp",
    group: "Essential services",
    label: "Facilities providing family planning services",
    sample: 894,
    tip: "Facilities offering modern contraceptive methods and counselling.",
  },
  {
    id: "gmp",
    group: "Essential services",
    label: "Facilities providing growth monitoring and promotion services",
    sample: 892,
    tip: "Facilities that routinely weigh and measure children and counsel caregivers.",
  },
  {
    id: "atm",
    group: "Essential services",
    label: "Facilities providing ATM services",
    sample: 749,
    tip: "Facilities offering HIV/AIDS, tuberculosis and malaria services.",
  },
  {
    id: "bem",
    group: "Emergency obstetric and newborn care",
    label: "Facilities providing BEmONC services",
    sample: 292,
    tip: "Basic Emergency Obstetric and Newborn Care services.",
  },
  {
    id: "cem",
    group: "Emergency obstetric and newborn care",
    label: "Facilities providing CEmONC services",
    sample: 30,
    tip: "Comprehensive Emergency Obstetric and Newborn Care services.",
  },
  {
    id: "acchi",
    group: "System readiness",
    label: "Facilities accredited for health insurance",
    sample: 0,
    tip: "Facilities accredited by the state health insurance scheme.",
  },
  {
    id: "accbh",
    group: "System readiness",
    label: "Facilities accredited for BHCPF",
    sample: 184,
    tip: "Basic Health Care Provision Fund: established to strengthen primary health care services.",
  },
  {
    id: "accdh",
    group: "System readiness",
    label: "Facilities accredited on DHIS2",
    sample: 981,
    tip: "District Health Information System used for collecting and managing health data.",
  },
];

export const SHP_CADRES: CadreSeed[] = (
  [
    ["Medical Doctors", 276],
    ["Nurses/Midwives", 1350],
    ["Community Health Extension Workers", 943],
    ["Junior Community Health Extension Workers", 346],
    ["Pharmacists", 60],
    ["Physiotherapists", 2],
    ["Pharmacy Technicians", 71],
    ["Lab Scientists", 167],
    ["Lab Technicians", 289],
    ["Medical Record Officers", 243],
    ["Other Health Professionals", 4915],
  ] as const
).map((r, i) => ({
  id: "c" + String(i + 1).padStart(2, "0"),
  name: r[0],
  sample: r[1],
}));

export const SHP_TRAINING: Array<[string, number, number]> = [
  ["College(s) of Medicine", 1, 3],
  ["School(s) of Nursing & Midwifery", 7, 8],
  ["School(s) of Health Technology", 2, 1],
  ["School of Pharmacy", 1, 2],
];

export const SHP_QUOTAS: Array<[string, string, number | null]> = [
  ["College(s) of Medicine", "Medicine", 225],
  ["College(s) of Medicine", "Dentistry", null],
  ["School(s) of Nursing & Midwifery", "Nursing", 660],
  ["School(s) of Nursing & Midwifery", "Midwifery", 300],
  ["School(s) of Nursing & Midwifery", "Nursing University Graduates", 600],
  [
    "School(s) of Health Technology",
    "Community Health Extension Workers",
    75,
  ],
  [
    "School(s) of Health Technology",
    "Junior Community Health Extension Workers",
    50,
  ],
  ["School(s) of Health Technology", "Pharm Tech", 50],
  ["School(s) of Health Technology", "Dental Technician", null],
  ["School(s) of Health Technology", "Lab Tech", 85],
  ["School(s) of Health Technology", "Medical Record Officers", 50],
  ["School(s) of Health Technology", "Public Health", 160],
  ["School of Pharmacy", "Pharmacy", 100],
];

export const SHP_QUOTA_PRINTED_TOTAL = 2335;

export const SHP_FIN = {
  source: "State Budget and BIR records",
  stateBudget: 3366,
  stateCap: 2073,
  stateRec: 1293,
  healthBudget: 360.7,
  healthCap: 44.5,
  healthRec: 316.2,
  statePerf: 2838,
  statePerfCap: 1773,
  statePerfRec: 1064,
  healthPerf: 292.8,
  healthPerfCap: 38,
  healthPerfRec: 254.8,
  perCapita: 11318.14,
  phc: 17.4,
  shcthc: 343.3,
  programmes: [
    ["Health Governance", 276.2, 217.7],
    ["Community Engagement", 0.1, 0.1],
    ["Essential Package of Health", 13.2, 13.2],
    ["HRH", 18.7, 18.4],
    ["Health Infrastructure", 51.4, 42.5],
    ["Supply Chain", null, null],
    ["Health Information System", null, null],
    ["Health Security", null, null],
    ["UHC Financial Protection", 0.1, 0.1],
    ["Unclassified Health Sector", 0.1, 0.7],
  ] as Array<[string, number | null, number | null]>,
};

export const SHP_SCORECARDS: ScorecardSeed[] = [
  {
    id: "hi",
    name: "Health Insurance",
    source: "State Ministry of Health",
    items: [
      ["Existence of a State Social Health Insurance Agency", "R"],
      ["Health Insurance Made Mandatory", "G"],
      ["At least 67% Equity Funds Release", "G"],
      ["Government Contribution for Formal Sector Released", "G"],
      ["Employee Contribution for Formal Sector", "R"],
    ],
  },
  {
    id: "nu",
    name: "Nutrition",
    source: "State Committee on Food and Nutrition (SCFN)",
    items: [
      ["Existence of State Committee on Food and Nutrition", "G"],
      ["Presence of Nutrition Departments in Relevant MDAs", "R"],
      ["Existence of State Council on Nutrition", "G"],
      [
        "Existence of Local Government Committee on Food and Nutrition",
        "G",
      ],
      ["Availability of Multi-Sectoral Action Plan for Nutrition", "R"],
      ["Approved Six Months Paid Maternity Leave", "G"],
      ["Availability of Government-Owned Creche", "G"],
      ["Budget Line for Nutrition in Key MDAs", "G"],
      ["Release of Funds for Nutrition", "R"],
    ],
  },
  {
    id: "ds",
    name: "Sustainable Drug Supply Scheme",
    source: "State Ministry of Health",
    items: [
      ["State Has Established an Autonomous DMA Backed by Law", "G"],
      ["Drug Management Agency is Capitalised", "R"],
      ["At least 60% of the Focal Ward PHCs is Capitalised", "R"],
      ["State Has a Single Supply Chain System", "R"],
      ["DMA Has Pharma-grade Warehouse with Adequate Capacity", "R"],
      ["State Manages Last Mile Delivery", "R"],
    ],
  },
  {
    id: "ph",
    name: "Primary Health Care Leadership Challenge",
    source: "State Ministry of Health",
    items: [
      ["PHC Performance Review Conducted and Presented at SEC Meeting", "G"],
      ["State Health Budget Informed by AOP and Linked to SSHDP", "R"],
      [
        "Availability of Adequate and Equitably Distributed Essential Health Workers",
        "R",
      ],
      [
        "Availability of Core Set of Essential Health Commodities in Ward Focal Facilities",
        "G",
      ],
      ["Coverage of Essential Health Services in Ward Focal PHCs", "R"],
    ],
  },
  {
    id: "hm",
    name: "Health Management Information System",
    source: "State Ministry of Health",
    items: [
      ["At least 80% of Facilities on DHIS2", "G"],
      ["Quarterly Performance Review Conducted", "R"],
      ["Functionality of Health Data Consultative Committee", "R"],
      [
        "Availability of Data Centre with at least Three Computers, a Central Screen and Staff Capacity",
        "R",
      ],
      ["NHMIS Reporting Rate of at least 80%", "G"],
    ],
  },
  {
    id: "hs",
    name: "Health Security",
    source: "State Ministry of Health",
    items: [
      ["State JEE and five-year SAPHS", "R"],
      ["Annual assessment and Annual Operational Plan", "R"],
      ["Functional multisectoral PHEMC", "R"],
      ["NCDC-recognised public health laboratory", "R"],
      ["Epidemiology Unit with dedicated funding", "R"],
      ["At least 50% of outbreaks meeting 7-1-7", "R"],
      ["Intra-state specimen referral and transport", "R"],
      ["Functional PHEOC", "R"],
      ["Functional infectious disease treatment facility", "R"],
    ],
  },
];

export const SHP_INSURANCE: Array<[string, number | null]> = [
  ["Formal", 37537],
  ["Informal", 275],
  ["TISHIP", null],
  ["BHCPF", 75283],
  ["Equity", 51970],
  ["Others", 2540],
];

export const SHP_INSURANCE_PRINTED_TOTAL = 165065;

export const SHP_COVERAGE: CoverageSeed[] = [
  {
    id: "ancs",
    group: "Maternal care",
    label: "ANC from skilled provider",
    v: 94,
    op: ">",
    t: 90,
    unit: "%",
    src: "DHIS2",
  },
  {
    id: "anc4",
    group: "Maternal care",
    label: "ANC 4 visits",
    v: 79,
    op: ">",
    t: 90,
    unit: "%",
    src: "DHIS2",
    tip: "Percentage of pregnant women who attended at least four antenatal care visits.",
  },
  {
    id: "sba",
    group: "Maternal care",
    label: "Delivery by skilled provider",
    v: 95,
    op: ">",
    t: 90,
    unit: "%",
    src: "DHIS2",
  },
  {
    id: "fdel",
    group: "Maternal care",
    label: "Delivery in health facility",
    v: 86,
    op: ">",
    t: 85,
    unit: "%",
    src: "DHIS2",
    tip: "Childbirth that takes place in a recognised health facility.",
  },
  {
    id: "p1",
    group: "Child health",
    label: "Penta 1",
    v: 96,
    op: ">",
    t: 90,
    unit: "%",
    src: "DHIS2",
  },
  {
    id: "p3",
    group: "Child health",
    label: "Penta 3",
    v: 80,
    op: ">",
    t: 80,
    unit: "%",
    src: "DHIS2",
  },
  {
    id: "mcpr",
    group: "Immunisation and family health",
    label: "Contraceptive prevalence rate (modern)",
    v: 18,
    op: ">",
    t: 27,
    unit: "%",
    src: "DHIS2",
    tip: "Percentage of women using modern contraceptive methods.",
  },
  {
    id: "unmet",
    group: "Immunisation and family health",
    label: "Unmet need for family planning",
    v: 20,
    op: "<",
    t: 5,
    unit: "%",
    src: "Survey",
  },
  {
    id: "ebf",
    group: "Nutrition",
    label: "Exclusive breastfeeding rate",
    v: 19,
    op: ">",
    t: 65,
    unit: "%",
    src: "Survey",
    tip: "Feeding infants only breast milk for the first six months of life.",
  },
  {
    id: "mal",
    group: "Emerging health challenges",
    label: "Malaria prevalence",
    v: 99,
    op: "<",
    t: 60,
    unit: "%",
    src: "DHIS2",
  },
  {
    id: "ipt3",
    group: "Emerging health challenges",
    label: "IPT3 coverage",
    v: 31,
    op: ">",
    t: 38,
    unit: "%",
    src: "DHIS2",
  },
  {
    id: "dm",
    group: "Emerging health challenges",
    label: "New cases of diabetes mellitus",
    v: 3581,
    unit: "count",
    src: "DHIS2",
  },
  {
    id: "htn",
    group: "Emerging health challenges",
    label: "New cases of hypertension",
    v: 16012,
    unit: "count",
    src: "DHIS2",
  },
];

export const SHP_OUTCOMES: OutcomeSeed[] = [
  {
    id: "zd",
    label: "Zero dose children (12 to 23 months)",
    v: 2381,
    src: "DHIS2",
  },
  {
    id: "stunt",
    label: "Children with stunting",
    v: 184948,
    src: "Survey",
  },
  {
    id: "waste",
    label: "Children with wasting",
    v: 75078,
    src: "Survey",
  },
  { id: "imr", label: "Infant mortality", v: 8973, src: "Survey" },
  { id: "u5mr", label: "Under 5 mortality", v: 63175, src: "Survey" },
];

export const SHP_FLAGSHIPS: Array<[string, string, string]> = [
  [
    "Abia ANPA Medical Mission",
    "A medical mission implemented by the Abia State Ministry of Health in collaboration with the Abia Association of Nigerian Physicians in the Americas (ANPA) to provide free medical services, including eye care, dental care, gynaecological treatment, general medical care, surgical interventions, and sexual and reproductive health education for indigent persons.",
    "Over 8,000 patients have received free medical and surgical services since inception, with additional knowledge sharing and skills transfer to health workers.",
  ],
  [
    "Free Surgeries for Hydrocele Patients Initiative",
    "A collaboration between the Abia State Ministry of Health and the Carter Center to provide free hydrocele surgeries and improve access to essential surgical care for men with scrotal hydrocele aged 18 years and above.",
    "A total of 105 free hydrocele surgeries were conducted as at the end of 2025, contributing to reduced disease burden and strengthened surgical capacity through training of doctors.",
  ],
  [
    "Abia State Eye Health Service Expansion and Strengthening Project",
    "A statewide initiative implemented by the Abia State Eye Health Management Bureau to improve the quality of eye care services, expand primary eye care through PHC eye clinics, provide free cataract surgeries, conduct outreach programmes, strengthen workforce development, and enhance service delivery across the 17 LGAs.",
    "A total of 5,899 individuals were screened for glaucoma, 300 cataract surgeries were conducted, eye health awareness improved, partnerships and community engagement were strengthened, and monthly revenue increased from ₦6.9 million to over ₦20 million.",
  ],
];

export const SHP_PARTNER_ROWS: Array<[string, string, "all" | "none"]> = [
  [
    "UNICEF (United Nations Children's Fund)",
    "Logistics and Supply Chain Management",
    "all",
  ],
  [
    "UNICEF (United Nations Children's Fund)",
    "Sexual, Reproductive & Maternal Health",
    "all",
  ],
  [
    "World Health Organization (WHO)",
    "Disease Surveillance & Epidemiology",
    "all",
  ],
  [
    "World Health Organization (WHO)",
    "Immunization & Child Health",
    "all",
  ],
  [
    "Catholic Caritas Foundation of Nigeria (CCFN) / Caritas Nigeria",
    "ATM (HIV/AIDS, Tuberculosis, Malaria)",
    "all",
  ],
  [
    "The Global Fund to Fight AIDS, Tuberculosis and Malaria (GFATM)",
    "ATM (HIV/AIDS, Tuberculosis, Malaria)",
    "all",
  ],
  [
    "MSI Reproductive Choices Nigeria (formerly Marie Stopes International)",
    "Sexual, Reproductive & Maternal Health",
    "all",
  ],
  [
    "Institute of Human Virology Nigeria (IHVN)",
    "ATM (HIV/AIDS, Tuberculosis, Malaria)",
    "none",
  ],
];

export const SHP_PARTNERS: string[] = (
  "Acasus|Achieving Health Nigeria Initiative (AHNi)|Action Against Hunger (AAH/ACF)|Action Health Incorporated (AHI)|Adolescents 360 (A360) (Project by PSI/SFH)|Advancing Nutrition (USAID)|African Field Epidemiology Network (AFENET)|African Mental Health Awareness & Care Initiative (AMHACI)|AIDS Healthcare Foundation (AHF)|Albarka Health Spring Foundation|Aliko Dangote Foundation (ADF)|Alive & Thrive (A&T)/FHI360 (Familly Health International)|Alliance for International Medical Action (ALIMA)|Amen Healthcare and Empowerment Foundation|AMURT (Ananda Marga Universal Relief Team) Nigeria|Andreno Paul Foundation|APIN Public Health Initiatives|Association for Reproductive and Family Health (ARFH)|Association of Civil Society Organizations on Malaria Control, Immunization and Nutrition (ACOMIN)|Gates Foundation (GF)|Breakthrough ACTION-Nigeria (BA-N)|Care Best Initiative (CBI)|Catholic Caritas Foundation of Nigeria (CCFN) / Caritas Nigeria|Catholic Relief Services (CRS)|CBM Global Disability Inclusion (CBM) (formerly Christian Blind Mission)|Centre for Clinical Care and Clinical Research (CCCRN)|Centre for Integrated Health Programs (CIHP)|Centre for Population and Reproductive Health (CPRH)|Centre for Women and Adolescent Health (CWAH)|Chemonics International|Chigari Foundation|Child Education and Community Development Initiative (CECDI)|CIET (Community Information for Epidemiological Trends)|Civil Society-Scaling Up Nutrition in Nigeria (CS-SUNN)|Clinton Health Access Initiative (CHAI)|Cooperazione Internazionale (COOPI)|Corona Management Systems (CMS)|Custos Foundation|Damien Foundation Belgium (DFB)|Data for Implementation (Data.FI)|Daughters of Mary Mother of Mercy (DMMM)|Development Delivery Partners (DDP)|DGI Consult|DKT International|Education as a Vaccine (EVA)|eHealth Africa|Elizabeth Glaser Pediatric AIDS Foundation (EGPAF)|Emergency Response Africa (ERA)|Evidence Action|Excellence Community Education Welfare Scheme (ECEWS)|Finpact Development Foundation (FINDEF)|Foundation for Sustainable Health Promotion and Development (FOSHPAD)|Frontier Health Markets (FHM) Engage|Gavi, the Vaccine Alliance|Georgetown Global Health Nigeria (GGHN)|Global Health Supply Chain – Procurement & Supply Management (GHSC-PSM) (USAID)|Global Village Healthcare Initiative for Africa (GHIV Africa)|Gloria Diri Foundation|HACEY Health Initiative|Health and National Development Support (HANDS)|Health Matters Incorporated (HMI)|Health Strategy and Delivery Foundation (HSDF)|Health Systems Consult Limited (HSCL)|Heartland Alliance|Helen Keller International (HKI)|HelpMum|Hope Givers Care and Support Organization|InStrat Global Health Solutions|Institute of Human Virology Nigeria (IHVN)|International Committee of the Red Cross (ICRC)|International Organization for Migration (IOM)|International Rescue Committee (IRC)|INTERSOS|Ipas Nigeria Health Foundation|Islamic Development Bank (IsDB)|Janna Health Foundation (JHF)|Jesuit Refugee Service (JRS)|Johns Hopkins Program for International Education in Gynecology and Obstetrics (JHPIEGO)|JSI Research & Training Institute, Inc. (JSI) (Projects: M-RITE, HAPPI)|KNCV Tuberculosis Foundation|Lafiya Programme (UK FCDO)|Lift Above Poverty Organization (LAPO) (Likely match for \"Lift for Africa\")|Lions Clubs International|Local Health System Sustainability Project (LHSS) (USAID)|Lonibu Health Development Foundation|LTR Medical Foundation (formerly Leprosy & TB Relief)|Malaria Consortium|Management Sciences for Health (MSH)|mDoc Healthcare|MEBS Global|Medicaid Cancer Foundation|Médecins Sans Frontières (MSF) / Doctors Without Borders|Mission to Save the Helpless (MITOSATH)|MOMENTUM Country and Global Leadership (MCGL) (USAID)|Mothers of Hope|MSD for Mothers|MSI Reproductive Choices Nigeria (formerly Marie Stopes International)|MTN Foundation|NEST360 (Newborn Essential Solutions and Technologies)|Network of People Living with HIV/AIDS in Nigeria (NEPWHAN)|New Incentives – All Babies Are Equal (NI-ABAE)|Nigeria Centre for Disease Control and Prevention (NCDC)|Nigerian Red Cross Society (NRCS)|Nutrition International|Parker Mobile Clinic|PATH|Pathfinder International|PharmAccess Foundation|Plan International Nigeria|Planned Parenthood Federation of Nigeria (PPFN)|Population Services International (PSI)|Première Urgence Internationale (PUI)|Pro-Health International|Project HOPE|Promoting Quality of Medicines Plus (PQM+) (USAID)|Protection Without Borders (PWB)|Redaid Nigeria|Resolve to Save Lives (RTSL)|RoLAC (Rule of Law and Anti-Corruption)|Rotary International|Safer Hands Health Initiative|Save the Children International (SCI)|Save the World Support Foundation|Shepherd for Health, Environment, Advocacy and Development (SHEAD)|Sightsavers|Slum and Rural Health Initiative (SRHIN)|Smiles for Mothers|Sociocapital Impact Group|Society for Family Health (SFH)|Solidarités International|Solina Centre for International Development and Research (SCIDaR)|Sorasun Foundation|Sydani Group|TAConnect (Technical Advice Connect)|The Carter Center|The Challenge Initiative (TCI)|The Global Fund to Fight AIDS, Tuberculosis and Malaria (GFATM)|The Leprosy Mission Nigeria (TLMN)|The Sultan Foundation for Peace and Development|The Task Force for Global Health|Trauma Care International Foundation (TCIF)|Tulsi Chanrai Foundation (TCF)|Ugo's Touch of Life Foundation (UTOLF)|UNAIDS (Joint United Nations Programme on HIV/AIDS)|UNFPA (United Nations Population Fund)|UNHCR (United Nations High Commissioner for Refugees)|UNICEF (United Nations Children's Fund)|USAID (United States Agency for International Development)|Vitamin Angels|Winning Children Foundation (WCF)|World Bank|World Food Programme (WFP)|World Health Organization (WHO)|Zipline"
).split("|");

export const SHP_INTERVENTIONS: string[] = [
  "Adolescent & Young People (AYP) Health",
  "ATM (HIV/AIDS, Tuberculosis, Malaria)",
  "Digital Health & HIS (Health Information Systems)",
  "Disease Surveillance & Epidemiology",
  "Gender-Based Violence (GBV) & Gender Mainstreaming",
  "Governance, Leadership & Policy (Distinct from HSS)",
  "Health Financing (Insurance, BHCPF)",
  "Health Security & Pandemic Preparedness",
  "Health System Strengthening (HSS)",
  "Humanitarian & Emergency Response",
  "Human Resources for Health (HRH)",
  "Immunization & Child Health",
  "Logistics and Supply Chain Management",
  "Mental Health & Psychosocial Support",
  "Neglected Tropical Diseases (NTDs)",
  "Non-Communicable Diseases (NCDs)",
  "Nutrition",
  "Private Sector Engagement (PSE)",
  "Research, Monitoring & Evaluation",
  "SBCC (Social & Behaviour Change) & Advocacy",
  "Service Delivery (General clinical care)",
  "Sexual, Reproductive & Maternal Health",
  "WASH (Water, Sanitation, and Hygiene)",
];

export const SHP_STATES: string[] = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
  "FCT",
];

export const CHAR_LIMIT = 300;
