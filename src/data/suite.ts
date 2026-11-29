/**
 * StarTech Suite: every module, bundle, price, industry, grant and the copy
 * of the pages built from them (the homepage, /suite, /suite/<module>,
 * /industries/<industry>, /grants and /custom). Prices live here and nowhere
 * else on those pages.
 *
 * Sources, Robert's decisions of 25 and 29 Nov 2026:
 * - copy and rules: startech_marketing gtm/playbooks/suite-positioning.md
 * - products and prices: startech_suite docs/01-products.md
 * - grant facts: startech_marketing gtm/playbooks/grant-routes/ (EDGE
 *   checked on Enterprise Singapore's pages, the charity grants on NCSS's
 *   and charities.gov.sg, as on /charities)
 *
 * Rules every line here follows (suite-positioning.md, "What is true today"):
 * - The modules are not built yet: say what is delivered after approval,
 *   never that anyone uses them now.
 * - No client names, logos or contract values: this repository is public.
 * - Grants: the client applies and StarTech prepares the quotation. Never
 *   "pre-approved" as a claim, never "grants stack".
 * - StarTech is not GST-registered: prices are final, no GST added.
 * - School Rosters prices are "quoted per school"; other Rosters buyers get
 *   "price on request". Customisation is "quoted per job" (no day rate yet).
 * - One person builds and supports everything: never "our team".
 *
 * English only for now. Pages built from this file show an "English only"
 * note in the other six languages (see components/suite/ui.tsx).
 */

/** S$ with thousands separators, the same in every runtime. */
export function sgd(amount: number): string {
  return `S$${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

/** Every price on the Suite pages. Final as of 25 Nov 2026. */
export const PRICES = {
  assistSmall: 6_400,
  assistStandard: 16_000,
  assistLarge: 28_000,
  assistAgency: 24_000,
  assistAgencySetup: 12_000,
  assistAgencyYearly: 4_000,
  assistAgencyNet: 4_800,
  careAgency: 24_000,
  careAgencySetup: 14_400,
  careAgencyYearly: 3_200,
  careAgencyNet: 4_800,
  bookingsAgency: 30_700,
  bookingsAgencySetup: 18_400,
  bookingsAgencyYearly: 4_100,
  bookingsAgencyNet: 6_140,
  bookingsCharitySmall: 3_000,
  bookingsCharitySmallSetup: 2_100,
  bookingsCharitySmallYearly: 300,
  bookingsCharitySmallNet: 780,
  bookingsCharityFull: 30_700,
  bookingsCharityFullNet: 9_620,
  reportsCharity: 22_600,
  reportsCharitySetup: 7_600,
  reportsCharityYearly: 5_000,
  reportsCharityNet: 7_600,
  reportsAgency: 4_800,
  reportsAgencyNet: 960,
  sitesCharity: 700,
  sitesCharityNet: 140,
  /** Setup and the first 12 months. EDGE pays up to 50%. */
  bundleTransport: 13_900,
  bundleFieldService: 13_900,
  bundleTuition: 4_900,
  /** From month 13, for every bundle. Not grant-funded. */
  monthly: 310,
  monthlyOfficeUsers: 15,
} as const;

/** EDGE pays up to half; the figure after the grant is exactly that. */
export const afterEdge = (price: number) => price / 2;

export type ModuleSlug =
  | "assist"
  | "care"
  | "bookings"
  | "dispatch"
  | "fleet"
  | "rosters"
  | "reports"
  | "sites";

/** One row of a price list. */
export interface PriceLine {
  /** Who the price is for, or which size. */
  who: string;
  /** What that price covers, when it needs saying. */
  scope?: string;
  price: string;
  /** How the price is made up, e.g. setup and yearly fee. */
  breakdown?: string;
  /** The grant that applies, in plain words. */
  grant?: string;
  /** What the client pays after that grant. */
  net?: string;
}

export interface SuiteModule {
  slug: ModuleSlug;
  /** "Assist": the product is "StarTech Assist". */
  name: string;
  /** What it is, in a few words. */
  category: string;
  /** Sold on top of the other parts. */
  addOn: boolean;
  /** The module page's heading: what the reader gets. */
  headline: string;
  /** One plain sentence: what it does in the buyer's day. */
  plain: string;
  /** The homepage card: one short line. */
  card: string;
  /** The price on the homepage card. */
  priceHint: string;
  forWho: string[];
  problem: string;
  version1: string[];
  customise: string[];
  prices: PriceLine[];
  priceNotes: string[];
  related: ModuleSlug[];
  /** Search and link-preview description. */
  description: string;
}

const OVER_3_YEARS = "over 3 years";

const TSS_NAME = "NCSS Transformation Sustainability Scheme (Green Lane)";
const CCF_NAME = "Charities Capability Fund";

export const MODULES: SuiteModule[] = [
  {
    slug: "assist",
    name: "Assist",
    category: "AI staff assistant",
    addOn: false,
    headline: "First drafts from your templates, and answers from your own files.",
    plain:
      "StarTech Assist writes the first draft of your letters, reports and replies from your own templates, and answers staff questions from your own files, showing where each answer came from.",
    card: "Drafts letters and replies from your templates, and answers staff questions from your own files, with the source.",
    priceHint: `From ${sgd(PRICES.assistSmall)}`,
    forWho: [
      "Companies whose staff write the same letters and look up the same rules every week",
      "Social service agencies",
      "Charities that answer a lot of enquiries",
    ],
    problem:
      "Staff search through folders for the right policy and retype the same letters. The answer depends on who remembers where things are.",
    version1: [
      "Upload your policies, procedures, templates and past letters: PDF, Word, Excel and scans.",
      "Staff ask questions in plain language. Every answer names the file and page it came from, and says so when your files do not answer it.",
      "First drafts from your templates: letters, case summaries, reports and email replies. Staff check and edit them; nothing is sent by itself.",
      "Incoming requests from email or a web form are sorted: category, urgency, a suggested reply and who should handle it.",
      "A spending limit on AI use, and a usage report every month.",
      "Admin and staff roles, and a record of every question and draft.",
    ],
    customise: [
      "Your own templates and sets of documents",
      "Your categories and rules for sorting incoming requests",
      "A link to your inbox, your web form or one of your systems",
      "Separate teams, each with its own files",
    ],
    prices: [
      { who: "Companies: small", scope: "One job, one set of documents", price: sgd(PRICES.assistSmall) },
      {
        who: "Companies: standard",
        scope: "Requests from your inbox or a web form, or a link to one of your systems",
        price: sgd(PRICES.assistStandard),
      },
      {
        who: "Companies: large",
        scope: "Links to two systems, or several teams",
        price: sgd(PRICES.assistLarge),
      },
      {
        who: "Social service agencies",
        scope: "Up to 30 staff, with a usage limit set out in the quote",
        price: `${sgd(PRICES.assistAgency)} ${OVER_3_YEARS}`,
        breakdown: `${sgd(PRICES.assistAgencySetup)} setup, then ${sgd(PRICES.assistAgencyYearly)} a year`,
        grant: `${TSS_NAME}, up to 80%`,
        net: sgd(PRICES.assistAgencyNet),
      },
    ],
    priceNotes: [
      "Companies: there is no grant, but the Enterprise Innovation Scheme gives a 400% tax deduction on the first S$50,000 a year of qualifying AI spending (years of assessment 2027 and 2028). Ask your accountant whether yours qualifies.",
      "Assist is a tool for your own staff, not a chatbot for your customers.",
    ],
    related: ["care", "bookings", "reports"],
    description:
      "StarTech Assist: an AI assistant that drafts letters from your templates and answers staff questions from your own files, with the source shown. From S$6,400.",
  },
  {
    slug: "care",
    name: "Care",
    category: "Case and care records",
    addOn: false,
    headline: "Every client's records in one place: intake, case notes and care plans.",
    plain:
      "StarTech Care gives agencies, homes and charities one place for every client's or resident's records, instead of spreadsheets and paper files.",
    card: "Intake, case notes, care plans and who handles which case, in one place instead of Word and Excel.",
    priceHint: `Agencies pay ${sgd(PRICES.careAgencyNet)} after the grant`,
    forWho: ["Social service agencies", "Homes", "Charities"],
    problem:
      "Case notes sit in Word files and spreadsheets, and nobody can see at a glance who is handling what.",
    version1: [
      "An intake form with set answers, which becomes the client's or resident's record.",
      "Case notes with the time, the author and attachments.",
      "Care plans: propose, approve and set review dates.",
      "Case allocation: assign cases to staff and see each person's load.",
      "Search, export to Excel, and rules for how long records are kept.",
    ],
    customise: [
      "Your intake questions and set answers",
      "Your care plan format and review cycle",
      "Your case types, teams and who can see what",
      "Reports for your board or your funders",
    ],
    prices: [
      {
        who: "Social service agencies",
        price: `${sgd(PRICES.careAgency)} ${OVER_3_YEARS}`,
        breakdown: `${sgd(PRICES.careAgencySetup)} setup, then ${sgd(PRICES.careAgencyYearly)} a year`,
        grant: `${TSS_NAME}, up to 80%`,
        net: sgd(PRICES.careAgencyNet),
      },
      { who: "Other charities and homes", price: "Price on request" },
    ],
    priceNotes: ["Your data can be kept in Singapore."],
    related: ["bookings", "assist", "reports"],
    description:
      "StarTech Care: case and care records for agencies, homes and charities. Intake, case notes, care plans, case allocation. Agencies pay S$4,800 after the grant.",
  },
  {
    slug: "bookings",
    name: "Bookings",
    category: "Bookings, visitors and attendance",
    addOn: false,
    headline: "People sign up online, get reminders and check in with a QR code.",
    plain:
      "With StarTech Bookings, people sign up online, get reminders, and check in with a QR code; you see who came without retyping anything.",
    card: "Sign-ups online, reminders, and check-in with a QR code. You see who came without retyping anything.",
    priceHint: `From ${sgd(PRICES.bookingsCharitySmall)} ${OVER_3_YEARS}`,
    forWho: ["Charities and social service agencies", "Tuition centres", "Clinics", "Schools"],
    problem:
      "Sign-ups arrive by form, phone and chat, and someone retypes them into a spreadsheet before every session.",
    version1: [
      "Programmes, classes, rooms or appointment slots, each with a capacity.",
      "A public sign-up page, with confirmations and reminders by email and WhatsApp.",
      "Visitor registration with a QR pass, and check-in by scanning it.",
      "Attendance and no-show reports.",
    ],
    customise: [
      "The questions on your sign-up form",
      "Your rules: capacity, who may book what, and when",
      "The wording and timing of reminders",
      "Links to your calendar or the tools you already use",
    ],
    prices: [
      {
        who: "Small charities",
        price: `${sgd(PRICES.bookingsCharitySmall)} ${OVER_3_YEARS}`,
        breakdown: `${sgd(PRICES.bookingsCharitySmallSetup)} setup, then ${sgd(PRICES.bookingsCharitySmallYearly)} a year`,
        grant: CCF_NAME,
        net: sgd(PRICES.bookingsCharitySmallNet),
      },
      {
        who: "Charities: full version",
        scope: "Bookings, volunteers, hours, QR attendance and reports",
        price: `${sgd(PRICES.bookingsCharityFull)} ${OVER_3_YEARS}`,
        grant: CCF_NAME,
        net: sgd(PRICES.bookingsCharityFullNet),
      },
      {
        who: "Social service agencies",
        price: `${sgd(PRICES.bookingsAgency)} ${OVER_3_YEARS}`,
        breakdown: `${sgd(PRICES.bookingsAgencySetup)} setup, then ${sgd(PRICES.bookingsAgencyYearly)} a year`,
        grant: `${TSS_NAME}, up to 80%`,
        net: sgd(PRICES.bookingsAgencyNet),
      },
      {
        who: "Tuition centres",
        scope: "With Reports and invoices, setup and the first 12 months",
        price: sgd(PRICES.bundleTuition),
        grant: "EDGE, up to 50%",
        net: sgd(afterEdge(PRICES.bundleTuition)),
      },
      {
        who: "Transport and field service firms",
        scope: "With Dispatch (and Fleet), setup and the first 12 months",
        price: sgd(PRICES.bundleTransport),
        grant: "EDGE, up to 50%",
        net: sgd(afterEdge(PRICES.bundleTransport)),
      },
    ],
    priceNotes: [],
    related: ["dispatch", "reports", "care"],
    description:
      "StarTech Bookings: online sign-ups, reminders, QR check-in and attendance reports. Small charities pay S$780 over 3 years after the grant.",
  },
  {
    slug: "dispatch",
    name: "Dispatch",
    category: "Jobs and dispatch",
    addOn: false,
    headline: "Every job on one screen, and on your workers' phones.",
    plain:
      "StarTech Dispatch puts every job or trip on one screen: assign it to a driver or technician, they get it on their phone, and you see when it's done.",
    card: "Every job or trip on one screen. Drivers and technicians get it on their phone; you see when it's done.",
    priceHint: `In bundles from ${sgd(PRICES.bundleTransport)}`,
    forWho: [
      "Chauffeur and transport firms",
      "Aircon, M&E and cleaning firms",
      "Pest control firms",
      "Logistics firms",
    ],
    problem: "Jobs are handed out by phone and WhatsApp, and bookings get lost on the way.",
    version1: [
      "Bookings from your customers or a booking portal, shown as jobs on a live board.",
      "Assign and reassign drivers or technicians. Each gets a job link on their phone: accept, on the way, arrived, done, with photo proof.",
      "Rate cards, and invoices with a PayNow QR code that go to Xero.",
      "With Fleet switched on, a driver or vehicle whose papers have expired cannot be assigned.",
    ],
    customise: [
      "Your job types, steps and checklists",
      "Your rate cards and invoice layout",
      "The look and questions of your booking portal",
      "Links to your calendar or WhatsApp",
    ],
    prices: [
      {
        who: "Chauffeur and transport firms",
        scope: "StarTech Suite with Fleet: Bookings, Dispatch and Fleet, setup and the first 12 months",
        price: sgd(PRICES.bundleTransport),
        grant: "EDGE, up to 50%",
        net: sgd(afterEdge(PRICES.bundleTransport)),
      },
      {
        who: "Field service firms",
        scope: "Bookings and Dispatch, with Fleet if you run vans, setup and the first 12 months",
        price: sgd(PRICES.bundleFieldService),
        grant: "EDGE, up to 50%",
        net: sgd(afterEdge(PRICES.bundleFieldService)),
      },
    ],
    priceNotes: ["Dispatch is sold in a bundle."],
    related: ["fleet", "bookings", "reports"],
    description:
      "StarTech Dispatch: every job on one screen and on each worker's phone, with rate cards and PayNow invoices. In bundles from S$13,900, or S$6,950 after EDGE.",
  },
  {
    slug: "fleet",
    name: "Fleet",
    category: "Vehicles and drivers",
    addOn: false,
    headline: "Know which vehicles and drivers are ready, before anything expires.",
    plain:
      "StarTech Fleet keeps your vehicles' and drivers' papers in one place, warns you before anything expires, and shows who is free and when.",
    card: "Vehicle and driver papers in one place, with alerts before anything expires and who is free when.",
    priceHint: `In bundles from ${sgd(PRICES.bundleTransport)}`,
    forWho: [
      "Chauffeur and transport firms",
      "Logistics firms",
      "Field service firms with vans",
      "Tour and school bus operators",
    ],
    problem:
      "An expired licence, road tax or insurance is found too late, after the job is already assigned.",
    version1: [
      "Vehicle records: plate, model, seats, road tax, insurance, inspection and servicing dates.",
      "Driver records, your own and your partners': licences, including the vocational licence (PDVL), and when they expire.",
      "Alerts before anything expires. With Dispatch switched on, an expired driver or vehicle cannot be assigned.",
      "Availability: which vehicles and drivers are free, and when.",
      "Servicing reminders and a simple mileage log.",
    ],
    customise: [
      "Your vehicle types and the papers you track",
      "When alerts go out, and who gets them",
      "What partner drivers can see and do",
    ],
    prices: [
      {
        who: "Chauffeur and transport firms",
        scope: "StarTech Suite with Fleet: Bookings, Dispatch and Fleet, setup and the first 12 months",
        price: sgd(PRICES.bundleTransport),
        grant: "EDGE, up to 50%",
        net: sgd(afterEdge(PRICES.bundleTransport)),
      },
      {
        who: "Field service firms with vans",
        scope: "Bookings, Dispatch and Fleet, setup and the first 12 months",
        price: sgd(PRICES.bundleFieldService),
        grant: "EDGE, up to 50%",
        net: sgd(afterEdge(PRICES.bundleFieldService)),
      },
    ],
    priceNotes: ["Fleet is sold in a bundle."],
    related: ["dispatch", "bookings", "reports"],
    description:
      "StarTech Fleet: vehicle and driver records, alerts before licences, road tax or insurance expire, and who is free when. In bundles from S$13,900.",
  },
  {
    slug: "rosters",
    name: "Rosters",
    category: "Shifts and duties",
    addOn: false,
    headline: "Fair rosters and relief cover, planned by your rules instead of by hand.",
    plain:
      "StarTech Rosters plans duties and shifts from your rules, proposes cover when someone is away, and shows that the load is fair.",
    card: "Duties and shifts planned from your rules, cover proposed when someone is away, and a fairness report.",
    priceHint: "Schools: quoted per school",
    forWho: [
      "Schools: relief planning and exam duties",
      "F&B and retail",
      "Security and cleaning firms",
      "Homes",
    ],
    problem:
      "Rosters are built by hand, some people end up carrying more than others, and last-minute gaps are filled by phone.",
    version1: [
      "Import the timetable or shift pattern from the file you already use.",
      "Rules: availability, skills or subject, department, workload balance, limits, and people to leave out.",
      "A daily relief or cover proposal; the admin checks it and publishes it.",
      "Duty rosters for events such as exams, with special arrangements.",
      "A fairness report, email and phone notifications, and a record of every change.",
    ],
    customise: [
      "Your rules and limits",
      "The format of your timetable or shift file",
      "Who is told what, and when",
    ],
    prices: [
      { who: "Schools", price: "Quoted per school", scope: "Through a GeBIZ quotation" },
      { who: "Other organisations", price: "Price on request" },
    ],
    priceNotes: ["Data for schools is kept in Singapore."],
    related: ["bookings", "reports", "assist"],
    description:
      "StarTech Rosters: duties and shifts planned from your rules, relief and exam duty rosters for schools, and a fairness report. Schools are quoted per school.",
  },
  {
    slug: "reports",
    name: "Reports",
    category: "Your numbers on one screen",
    addOn: true,
    headline: "Your numbers on one screen, without rebuilding spreadsheets every month.",
    plain:
      "StarTech Reports puts your numbers on one screen: donors, attendance, jobs and money, from the other parts of the Suite. For charities it includes a donor database.",
    card: "Donors, attendance, jobs and money on one screen, instead of spreadsheets rebuilt every month.",
    priceHint: `From ${sgd(PRICES.reportsAgency)} ${OVER_3_YEARS}`,
    forWho: ["Charities", "Social service agencies", "Any organisation using the Suite"],
    problem: "The numbers for the board or funders are rebuilt by hand every month.",
    version1: [
      "One screen with your numbers, over the records in your other StarTech parts.",
      "A donor database, for charities.",
      "Data brought in from the spreadsheets and systems you already use.",
    ],
    customise: [
      "The numbers and charts your board or funders ask for",
      "Exports in the format you need",
    ],
    prices: [
      {
        who: "Charities",
        scope: "Donor database and your numbers on one screen",
        price: `${sgd(PRICES.reportsCharity)} ${OVER_3_YEARS}`,
        breakdown: `${sgd(PRICES.reportsCharitySetup)} setup, then ${sgd(PRICES.reportsCharityYearly)} a year`,
        grant: CCF_NAME,
        net: sgd(PRICES.reportsCharityNet),
      },
      {
        who: "Social service agencies",
        scope: "Your numbers on one screen",
        price: `${sgd(PRICES.reportsAgency)} ${OVER_3_YEARS}`,
        grant: `${TSS_NAME}, up to 80%`,
        net: sgd(PRICES.reportsAgencyNet),
      },
      {
        who: "Tuition centres",
        scope: "With Bookings and invoices, setup and the first 12 months",
        price: sgd(PRICES.bundleTuition),
        grant: "EDGE, up to 50%",
        net: sgd(afterEdge(PRICES.bundleTuition)),
      },
    ],
    priceNotes: [
      "Under Green Lane, a donor system counts only as an upgrade to one the agency already uses.",
    ],
    related: ["bookings", "care", "assist"],
    description:
      "StarTech Reports: donors, attendance, jobs and money on one screen, with a donor database for charities. Agencies pay S$960 after the NCSS grant.",
  },
  {
    slug: "sites",
    name: "Sites",
    category: "Websites",
    addOn: true,
    headline: "A clear, fast website that people can find and use on their phones.",
    plain:
      "StarTech Sites builds a clear, fast website of 5 to 8 pages that people can find and use on their phones, with the first year of hosting.",
    card: "A clear, fast website of 5 to 8 pages that works on phones, with the first year of hosting.",
    priceHint: `Charities: ${sgd(PRICES.sitesCharity)}`,
    forWho: ["Any organisation with an old website, or none"],
    problem: "An old website, or none at all, so people cannot find you or see what you do.",
    version1: [
      "5 to 8 pages that work on phones.",
      "For charities, the transparency pages that donors and the public look for.",
      "The first year of hosting.",
    ],
    customise: ["Your words, photos and colours", "More pages or languages"],
    prices: [
      {
        who: "Charities",
        scope: "One-off, with the first year of hosting",
        price: sgd(PRICES.sitesCharity),
        grant: `${CCF_NAME}, 80%`,
        net: sgd(PRICES.sitesCharityNet),
      },
      { who: "Other organisations", price: "Price on request" },
    ],
    priceNotes: [
      "The Charities Capability Fund pays 80% of a new website, up to S$3,000, for charities with receipts under S$10 million.",
    ],
    related: ["bookings", "reports", "assist"],
    description:
      "StarTech Sites: a clear, fast website of 5 to 8 pages that works on phones, with the first year of hosting. Charities pay S$140 after the grant.",
  },
];

export function getModule(slug: string): SuiteModule | undefined {
  return MODULES.find((m) => m.slug === slug);
}

/** The bundles StarTech quotes for EDGE: setup and the first 12 months. */
export const BUNDLES = [
  {
    name: "StarTech Suite with Fleet",
    who: "Chauffeur and transport firms",
    modules: ["bookings", "dispatch", "fleet"] as ModuleSlug[],
    price: PRICES.bundleTransport,
    industry: "transport" as IndustrySlug,
  },
  {
    name: "StarTech Suite: Bookings and Dispatch",
    who: "Field service firms (add Fleet if you run vans)",
    modules: ["bookings", "dispatch"] as ModuleSlug[],
    price: PRICES.bundleFieldService,
    industry: "field-service" as IndustrySlug,
  },
  {
    name: "StarTech Suite: Bookings and Reports",
    who: "Tuition centres",
    modules: ["bookings", "reports"] as ModuleSlug[],
    price: PRICES.bundleTuition,
    industry: "schools" as IndustrySlug,
  },
];

/** What every bundle includes, and what it costs from month 13. */
export const BUNDLE_TERMS = {
  includes:
    "Each bundle price covers setup with your data, staff training and the first 12 months. Invoices with a PayNow QR code, sent to Xero, come with every bundle.",
  monthlyUsers: `For up to ${PRICES.monthlyOfficeUsers} office users. Drivers and field staff who use the phone link are free.`,
  monthly: `From month 13, each bundle costs ${sgd(PRICES.monthly)} a month for up to ${PRICES.monthlyOfficeUsers} office users. Drivers and field staff who use the phone link are free.`,
  monthlyCovers: "It covers hosting, backups, updates, support, and a full export of your data at any time.",
  monthlyGrant: "Grants do not cover the monthly fee.",
  erp: "A bundle is an ERP: one system that runs your bookings, jobs and invoices together, so nothing is typed twice. Because it covers three or more parts of your business, it can qualify for the EDGE grant, which pays up to half.",
};

export const PRICES_FINAL =
  "StarTech is not GST-registered, so every price here is final: no GST is added. Invoices are due within 7 days.";

type IndustrySlug = "charities" | "transport" | "field-service" | "schools";

/** One priced offer on an industry page. */
interface IndustryOffer {
  title: string;
  body: string;
  modules: ModuleSlug[];
  prices: PriceLine[];
}

export interface Industry {
  slug: IndustrySlug;
  name: string;
  /** The homepage tile. */
  tile: string;
  tileModules: string;
  tilePrice: string;
  eyebrow: string;
  headline: string;
  intro: string;
  problems: string[];
  offers: IndustryOffer[];
  customise: string[];
  notes: string[];
  /** Sold as an EDGE bundle with a monthly fee from month 13 ("tuition" names who, when not everyone). */
  bundle: "all" | "tuition" | "none";
  /** Replaces the ERP explanation above the prices. */
  offerSub?: string;
  /** A further page on the same subject. */
  more?: { label: string; href: string };
  description: string;
}

const edgeLine = (price: number): PriceLine => ({
  who: "Setup and the first 12 months",
  price: sgd(price),
  grant: "EDGE, up to 50%",
  net: sgd(afterEdge(price)),
});

const moduleLine = (slug: ModuleSlug, index: number): PriceLine => {
  const line = getModule(slug)!.prices[index];
  return { ...line, who: `${getModule(slug)!.name}: ${line.who.toLowerCase()}` };
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "charities",
    name: "Charities and social services",
    tile: "Case records, sign-ups and an AI assistant for staff.",
    tileModules: "Care, Bookings and Assist, plus Reports and Sites",
    tilePrice: "Grants up to 80%",
    eyebrow: "Charities and social services",
    headline: "Case records, sign-ups and an AI assistant, with grants up to 80%.",
    intro:
      "For charities, social service agencies and homes. Switch on Care, Bookings and Assist, and add Reports and Sites if you need them. Two grants can pay up to 80%, and StarTech prepares the quote your application needs.",
    problems: [
      "Case notes kept in Word files and spreadsheets",
      "Sign-ups by form and chat, retyped before every session",
      "Staff writing the same letters again and again",
      "Numbers for the board rebuilt by hand every month",
    ],
    offers: [
      {
        title: "Social service agencies",
        body: `The ${TSS_NAME} pays up to 80%, for up to 3 years. One quote is enough: StarTech's.`,
        modules: ["care", "bookings", "assist", "reports"],
        prices: [
          moduleLine("care", 0),
          moduleLine("bookings", 2),
          moduleLine("assist", 3),
          moduleLine("reports", 1),
        ],
      },
      {
        title: "Other charities and IPCs",
        body: `The ${CCF_NAME} pays 80% of the first year and 50% of years 2 and 3, up to S$40,000 per charity. Applications close on 31 January 2027.`,
        modules: ["bookings", "reports", "sites"],
        prices: [moduleLine("bookings", 0), moduleLine("bookings", 1), moduleLine("reports", 0), moduleLine("sites", 0)],
      },
    ],
    customise: [
      "Your intake questions and care plan format",
      "Your sign-up forms, volunteer roles and reminders",
      "Your letter templates and the files Assist answers from",
      "The numbers your board and funders ask for",
    ],
    notes: [
      "Your data can be kept in Singapore.",
      "Care for other charities and homes: price on request.",
    ],
    bundle: "none",
    offerSub: "Each part is priced on its own, over 3 years, with the grant that fits you.",
    more: { label: "How the two grants work, with worked examples", href: "/charities" },
    description:
      "Case records, sign-ups and an AI staff assistant for charities and social service agencies, from StarTech Suite. NCSS and Charities Capability Fund grants pay up to 80%.",
  },
  {
    slug: "transport",
    name: "Chauffeurs and transport",
    tile: "Bookings, trips and drivers in one system: StarTech Suite with Fleet.",
    tileModules: "Bookings, Dispatch and Fleet",
    tilePrice: `${sgd(PRICES.bundleTransport)}, or ${sgd(afterEdge(PRICES.bundleTransport))} after EDGE`,
    eyebrow: "Chauffeurs and transport",
    headline: "StarTech Suite with Fleet: bookings, trips and drivers in one system.",
    intro:
      "For chauffeur, limousine and transport firms. Customers book, you assign the trip, the driver gets it on their phone, and a driver or vehicle with expired papers cannot be sent out.",
    problems: [
      "Bookings arrive by phone, email and WhatsApp",
      "Trips are assigned in a chat group",
      "An expired PDVL, road tax or insurance is found too late",
      "Invoices are typed up at the end of the month",
    ],
    offers: [
      {
        title: "StarTech Suite with Fleet",
        body: "Bookings, Dispatch and Fleet, with invoices that carry a PayNow QR code and go to Xero.",
        modules: ["bookings", "dispatch", "fleet"],
        prices: [edgeLine(PRICES.bundleTransport)],
      },
    ],
    customise: [
      "A booking portal for your corporate clients",
      "Your rate cards: hourly, transfers and extras",
      "Partner drivers and what they can see",
      "Your invoice layout",
    ],
    notes: [],
    bundle: "all",
    description:
      "StarTech Suite with Fleet: bookings, trips, vehicle and driver records in one system, for chauffeur and transport firms. S$13,900, or S$6,950 after a 50% EDGE grant.",
  },
  {
    slug: "field-service",
    name: "Field service",
    tile: "Jobs, technicians and invoices in one system.",
    tileModules: "Bookings and Dispatch, plus Fleet for vans",
    tilePrice: `${sgd(PRICES.bundleFieldService)}, or ${sgd(afterEdge(PRICES.bundleFieldService))} after EDGE`,
    eyebrow: "Field service",
    headline: "Jobs, technicians and invoices in one system.",
    intro:
      "For aircon, M&E, cleaning and pest control firms. Customers book, you assign the job, the technician gets it on their phone with photo proof, and the invoice goes out with a PayNow QR code.",
    problems: [
      "Jobs handed out by phone and WhatsApp",
      "No clear view of which technician is where",
      "Proof of work lost in chat threads",
      "Invoices typed up by hand",
    ],
    offers: [
      {
        title: "StarTech Suite: Bookings and Dispatch",
        body: "Add Fleet at the same price if you run vans. Invoices carry a PayNow QR code and go to Xero.",
        modules: ["bookings", "dispatch", "fleet"],
        prices: [edgeLine(PRICES.bundleFieldService)],
      },
    ],
    customise: [
      "Your job types, checklists and service reports",
      "Your rate cards and invoice layout",
      "Reminders for repeat servicing",
      "Links to your calendar or WhatsApp",
    ],
    notes: [],
    bundle: "all",
    description:
      "Bookings, jobs on technicians' phones and PayNow invoices in one system, for aircon, M&E, cleaning and pest control firms. S$13,900, or S$6,950 after a 50% EDGE grant.",
  },
  {
    slug: "schools",
    name: "Schools and tuition centres",
    tile: "Class sign-ups for tuition centres, and relief and exam duty rosters for schools.",
    tileModules: "Bookings and Reports; Rosters for schools",
    tilePrice: `Tuition ${sgd(PRICES.bundleTuition)}; schools quoted per school`,
    eyebrow: "Schools and tuition centres",
    headline: "Class sign-ups for tuition centres, and fair relief rosters for schools.",
    intro:
      "Tuition centres get sign-ups, attendance and invoices in one system. Schools get relief planning and exam duty rosters made from their own rules.",
    problems: [
      "Sign-ups and attendance kept in chat groups and spreadsheets",
      "Fees chased by hand",
      "Relief timetables built by hand every morning",
      "Exam duties that never feel fair",
    ],
    offers: [
      {
        title: "Tuition centres",
        body: "Bookings and Reports, with invoices that carry a PayNow QR code.",
        modules: ["bookings", "reports"],
        prices: [edgeLine(PRICES.bundleTuition)],
      },
      {
        title: "Schools",
        body: "Rosters for relief planning and exam duties. Schools buy through GeBIZ quotations, and data is kept in Singapore.",
        modules: ["rosters"],
        prices: [{ who: "Rosters", price: "Quoted per school" }],
      },
    ],
    customise: [
      "Your class types, terms and fee rules",
      "Your relief rules, departments and limits",
      "The format of your timetable file",
    ],
    notes: [],
    bundle: "tuition",
    offerSub:
      "Tuition centres buy a bundle, and an EDGE grant can pay up to half of it. Schools buy Rosters through a GeBIZ quotation.",
    description:
      "Class sign-ups, attendance and invoices for tuition centres (S$4,900, or S$2,450 after EDGE), and relief and exam duty rosters for schools, quoted per school.",
  },
];

export function getIndustry(slug: string): Industry | undefined {
  return INDUSTRIES.find((i) => i.slug === slug);
}

/** Ready, Customised, Custom build (suite-positioning.md). */
export const WAYS_TO_BUY = [
  {
    name: "Ready",
    body: "Switch on the parts you need. StarTech sets them up with your data, your staff and your rules.",
    price: "Fixed prices per part or bundle.",
  },
  {
    name: "Customised",
    body: "Your screens, forms, rules and reports, and links to the tools you already use, such as Xero, calendars and WhatsApp.",
    price: "Quoted per job, in the same quote. Inside an EDGE quote it counts as setup.",
  },
  {
    name: "Custom build",
    body: "When nothing fits, StarTech builds it on the same base, so Suite parts can be added later.",
    price: "Quoted per project.",
  },
];

/** The two lines every Suite page repeats: what exists today, and when. */
export const STATUS = {
  short: "Designed and priced. Built after your approval.",
  long: "Every part is designed and priced. It is built and set up for you after you approve the quote, and ready within about 10 weeks of approval.",
};

export const PREVIEW = {
  label: "Book a preview",
  what: "A 20-minute call: Robert walks you through the planned screens for your kind of organisation, and what a grant could pay.",
};

/** The grants, as on /grants. Facts as on the official pages (see the header). */
export const GRANTS = [
  {
    id: "edge",
    who: "Companies (SMEs)",
    rate: "Up to 50%",
    name: "EDGE Grant",
    body: "From Enterprise Singapore. It can pay up to half of a system that runs three or more parts of your business, such as bookings, jobs, vehicles and invoices.",
    points: [
      "For Singapore companies at least 30% owned by Singapore citizens or permanent residents, and not run from home.",
      "It supports up to 12 months of software. The cost is capped at S$60,000, so the grant is at most S$30,000.",
      "Only for work not yet started or paid for when you apply.",
      "The monthly fee from month 13 is not covered.",
    ],
    examples: [
      { name: "StarTech Suite with Fleet", price: sgd(PRICES.bundleTransport), net: sgd(afterEdge(PRICES.bundleTransport)) },
      { name: "Field service: Bookings and Dispatch", price: sgd(PRICES.bundleFieldService), net: sgd(afterEdge(PRICES.bundleFieldService)) },
      { name: "Tuition centres: Bookings and Reports", price: sgd(PRICES.bundleTuition), net: sgd(afterEdge(PRICES.bundleTuition)) },
    ],
    source: {
      label: "EDGE: integrated systems, on Enterprise Singapore's site",
      href: "https://www.enterprisesg.gov.sg/financial-support/edge-grant/automation-and-digitalisation/integrated-enterprise-systems/integrated-enterprise-resource-planning",
    },
  },
  {
    id: "tss",
    who: "Social service agencies",
    rate: "Up to 80%",
    name: TSS_NAME,
    body: "From NCSS. It pays up to 80% of a booking, event, case management, data analytics or AI productivity tool, for up to 3 years.",
    points: [
      "A grant of up to S$30,000 for each tool.",
      "One quote is enough: StarTech's, on NCSS's own template. There is no list of approved vendors.",
      "For agencies running at least 2 years, with an OHFSS assessment from the last 12 months.",
    ],
    examples: [
      { name: "Care: case and care records", price: sgd(PRICES.careAgency), net: sgd(PRICES.careAgencyNet) },
      { name: "Assist: AI staff assistant", price: sgd(PRICES.assistAgency), net: sgd(PRICES.assistAgencyNet) },
      { name: "Bookings and attendance", price: sgd(PRICES.bookingsAgency), net: sgd(PRICES.bookingsAgencyNet) },
    ],
    source: {
      label: "The scheme on NCSS's site",
      href: "https://ncss.gov.sg/grants/organisation-development/transformation-sustainability-scheme/pre-scoped-and-green-lane-solutions/",
    },
  },
  {
    id: "ccf",
    who: "Other registered charities and IPCs",
    rate: "Up to 80%",
    name: CCF_NAME,
    body: "It pays 80% of the first year and 50% of years 2 and 3, up to S$40,000 per charity.",
    points: [
      "Booking, volunteer, donor and case management systems, and AI productivity tools. One quote is enough: StarTech's.",
      "A new website: 80%, up to S$3,000, for charities with receipts under S$10 million.",
      "Applications close on 31 January 2027.",
    ],
    examples: [
      { name: "Online sign-ups for a small charity", price: sgd(PRICES.bookingsCharitySmall), net: sgd(PRICES.bookingsCharitySmallNet) },
      { name: "A new website", price: sgd(PRICES.sitesCharity), net: sgd(PRICES.sitesCharityNet) },
      { name: "Donor database and reports", price: sgd(PRICES.reportsCharity), net: sgd(PRICES.reportsCharityNet) },
    ],
    source: {
      label: "The fund on charities.gov.sg",
      href: "https://www.charities.gov.sg/Pages/Charities-and-IPCs/Grants-and-Support-for-Charities-IPCs/Charities-Capability-Fund.aspx",
    },
  },
];

/** The steps of a grant-funded purchase, as on /grants. */
export const GRANT_STEPS = [
  { lead: "Book a preview", detail: "Twenty minutes: the planned screens, and which grant fits you." },
  { lead: "Get the quotation", detail: "StarTech prepares it in the form your application needs, at no charge." },
  { lead: "You apply", detail: "Nothing is started, invoiced or paid before your application goes in." },
  { lead: "Ready within about 10 weeks", detail: "Once approved: setup with your data, and training for your staff." },
  { lead: "The grant pays you back", detail: "You pay StarTech, then claim the grant's share from the grant body." },
];

export const GRANT_RULES = [
  "You apply for the grant yourself. StarTech prepares the quotation and the details your application needs.",
  "Nothing is started, invoiced or paid before you apply. Starting or paying before the grant is approved can cost you the grant, so it is safest to wait for approval.",
  "The grant body decides whether you qualify and how much it pays. The figures here are the most it can pay.",
  "StarTech is not a pre-approved vendor for EDGE and not an NCSS-appointed vendor. Check the current rules on the official pages before you apply.",
];

/** How StarTech works: the homepage section and /custom. */
export const HOW_STARTECH_WORKS = [
  {
    lead: "One person, start to finish",
    detail:
      "You deal with Robert Rahardja, StarTech's Managing Director, from the first call to setup and support. Nothing is handed from a salesperson to someone you have never met.",
  },
  {
    lead: "Your data in Singapore when you need it",
    detail: "When your rules require it, as for schools and social service agencies, your data is kept in Singapore.",
  },
  {
    lead: "Ready within about 10 weeks of approval",
    detail: "Once you approve the quote, and your grant if you use one, your system is set up with your data and your staff are trained.",
  },
];

/** The steps from the first call to a working system. */
export const HOW_STEPS = [
  { lead: "Preview call", detail: "Twenty minutes. See the planned screens and say how you work." },
  { lead: "Fixed quote", detail: "The parts you need, any customising, and the grant that fits." },
  { lead: "Approval", detail: "Yours, and the grant body's if you apply for one." },
  { lead: "Setup and training", detail: "Your data moved in and your staff trained, within about 10 weeks." },
  { lead: "Support", detail: "Updates, backups and help from the same person." },
];

/** The homepage FAQ. */
export const FAQ = [
  {
    q: "Is StarTech Suite ready to use today?",
    a: "Not yet. Every part is designed and priced. It is built and set up for you after you approve the quote, and ready within about 10 weeks of approval. In the preview call you see the planned screens, each marked as a preview.",
  },
  {
    q: "We are not a charity, a transport firm, a field service company or a school. Is it for us?",
    a: "Probably. The parts are general: bookings, jobs, vehicles, shifts, records, numbers and an AI assistant. The four industry pages are examples. Tell us how you work, and you will hear which parts fit and what they cost.",
  },
  {
    q: "What if the way we work does not fit the standard version?",
    a: "That is what customising is for: your screens, forms, rules and reports, and links to Xero, calendars or WhatsApp. It is quoted per job, in the same quote. When nothing fits, StarTech builds what you need on the same base.",
  },
  {
    q: "What does it cost after the first year?",
    a: `Bundles include setup and the first 12 months. From month 13 the fee is ${sgd(PRICES.monthly)} a month for up to ${PRICES.monthlyOfficeUsers} office users; drivers and field staff who use the phone link are free. It covers hosting, backups, updates, support and a full export of your data at any time. Prices for charities and agencies are set out over 3 years.`,
  },
  {
    q: "How do the grants work?",
    a: "You apply, and StarTech prepares the quotation your application needs. Nothing is started, invoiced or paid before you apply. The grant body decides whether you qualify and how much it pays; no vendor can promise it.",
  },
  {
    q: "Is GST added to the prices?",
    a: "No. StarTech is not GST-registered, so every price on this site is final. Invoices are due within 7 days.",
  },
  {
    q: "Who owns the system and our data?",
    a: "Your data is yours, and you can export all of it at any time. With StarTech Suite, StarTech keeps the code and runs the system for you. For a custom build, who owns what is set out in the quote.",
  },
  {
    q: "What happens if Robert is unavailable?",
    a: "You deal with one person, and that is the point: no hand-offs. What protects you is that the system is documented and tested, and that your data can be exported at any time.",
  },
];

/** /custom: customising the Suite, and custom builds. */
export const CUSTOM = {
  eyebrow: "Customising and custom builds",
  headline: "When a ready product is not quite enough.",
  intro:
    "Many organisations want more than a ready product. StarTech shapes the Suite to the way you work, and builds what is missing when nothing fits.",
  customised: {
    title: "Customised",
    body: "The Suite, changed to fit you. It goes into the same quote as the parts you switch on.",
    points: [
      "Your screens and forms: the questions you ask, the fields you keep",
      "Your rules: who approves what, who sees what, what happens next",
      "Your reports, in the layout your board, funders or customers expect",
      "Links to the tools you already use, such as Xero, calendars and WhatsApp",
    ],
    price: "Quoted per job, in the same quote. Inside an EDGE quote, customising counts as setup.",
  },
  build: {
    title: "Custom build",
    body: "When nothing in the Suite fits, StarTech builds the system you need on the same base, so Suite parts can be added later without starting again.",
    points: [
      "A written scope and a fixed quote before any work starts",
      "Built and supported by the same person who scoped it",
      "Suite parts can be switched on later, on the same records",
    ],
    price: "Quoted per project.",
  },
  examples: [
    { module: "care" as ModuleSlug, line: "Your intake questions and care plan format" },
    { module: "dispatch" as ModuleSlug, line: "Your rate cards, job checklists and booking portal" },
    { module: "rosters" as ModuleSlug, line: "Your own rules, limits and timetable file" },
    { module: "assist" as ModuleSlug, line: "Your templates, and the files it answers from" },
  ],
  proof:
    "The skill behind it is not new: an operations system for an exporter in Japan, live with the client; an AI co-pilot delivered in Singapore in 2026; and an internal ERP build with 7,060 automated tests, tested but not deployed.",
  description:
    "Customising StarTech Suite to how you work, and custom builds when nothing fits. Quoted per job or per project, by the same person from start to finish.",
};

/** The homepage, top to bottom. */
export const HOME = {
  hero: {
    eyebrow: "StarTech Suite · Singapore",
    headline: "Business software, shaped to how you work.",
    sub: "StarTech Suite runs your bookings, jobs, rosters, vehicles, case records, an AI assistant and whatever else your business needs, in one system. Switch on what you need, and we shape it to your way of working or build what is missing. Singapore grants can pay up to half, and up to 80% for charities.",
    primary: PREVIEW.label,
    secondary: "See what grants pay",
    note: PREVIEW.what,
    cardPromise: "You deal with one person, from the first call to support.",
  },
  modules: {
    eyebrow: "StarTech Suite",
    title: "Eight parts to start with. Add anything else you need.",
    sub: "Each part does one job well, and they share the same records, so nothing is typed twice. Need something else, such as stock, quotations, orders, staff leave or a client portal? StarTech builds it into the same system.",
    addOn: "Add-on",
    more: "See all parts, bundles and the monthly fee",
  },
  ways: {
    eyebrow: "Three ways to buy",
    title: "Ready, customised, or built for you.",
    more: "More on customising and custom builds",
  },
  industries: {
    eyebrow: "Industries",
    title: "Made for the way your sector works.",
    sub: "StarTech Suite fits any organisation that takes bookings, sends people out to jobs, plans shifts or keeps records. These four pages show what it looks like in each.",
    other: "Not on the list? Tell us how you work, and you will hear which parts fit.",
  },
  grants: {
    eyebrow: "Grants",
    title: "A Singapore grant can pay a large share.",
    sub: "You apply; StarTech prepares the quotation your application needs. Nothing is started, invoiced or paid before you apply.",
    more: "How each grant works",
  },
  how: {
    eyebrow: "How StarTech works",
    title: "One person, from the first call to support.",
  },
  work: {
    eyebrow: "Proof of build skill",
    title: "What StarTech has built before.",
    sub: "The Suite is new; the skill behind it is not. Two client systems and one internal build, described the way a business owner would describe them. Client names are withheld.",
  },
  faq: {
    eyebrow: "Straight answers",
    title: "Questions worth asking first.",
  },
};

/** /suite */
export const SUITE_PAGE = {
  eyebrow: "StarTech Suite",
  headline: "One system for everything your business runs on.",
  intro:
    "Start with eight ready parts: bookings, jobs, rosters, vehicles, case records, numbers, websites and an AI assistant. They share the same records and one login. Need something else, such as stock, quotations, orders, staff leave or a client portal? StarTech builds it into the same system, shaped to how you work.",
  partsTitle: "Eight parts to start with",
  bundlesEyebrow: "Bundles",
  bundlesTitle: "Bundles with an EDGE grant",
  charitiesBundle:
    "Charities and social services: Care, Bookings and Assist, plus Reports and Sites, priced per part over 3 years, with grants up to 80%.",
  description:
    "StarTech Suite: one system for everything your business runs on. Eight ready parts, from bookings, jobs and rosters to case records and an AI assistant, and anything else built in. Bundles from S$4,900; grants can pay up to half.",
};

export const GRANTS_PAGE = {
  eyebrow: "Grants",
  headline: "What a Singapore grant can pay.",
  intro:
    "Grants can pay up to half of a new system for companies, and up to 80% for charities and social service agencies. You apply; StarTech prepares the quotation your application needs.",
  examplesLabel: "Examples",
  netLabel: "After the grant",
  stepsTitle: "From the first call to the grant paid",
  rulesTitle: "Good to know before you apply",
  eis: "Not a grant, but worth asking your accountant about: under the Enterprise Innovation Scheme, qualifying AI spending, such as StarTech Assist for a company, can earn a 400% tax deduction on the first S$50,000 a year (years of assessment 2027 and 2028). Spending a grant has paid for does not count.",
  description:
    "Singapore grants for StarTech Suite: EDGE up to 50% for SMEs, and up to 80% for charities and social service agencies. You apply; StarTech prepares the quotation.",
};

/** The contact form on the Suite pages: a preview call. */
export const PREVIEW_FORM = {
  label: PREVIEW.label,
  title: "Twenty minutes, and the screens you would use.",
  subtitle:
    "Robert walks you through the planned screens for your kind of organisation, and what a grant could pay. Tell us how you work today, and he replies within one working day to set a time.",
  placeholder:
    "What does your team do by hand today? Which parts interest you: bookings, jobs, vehicles, shifts, case records, numbers or the AI assistant?",
  send: PREVIEW.label,
  reassurance:
    "No charge and no commitment. The preview shows the planned screens, each marked as a preview: the parts are built after you approve a quote.",
};

/** The contact form on /custom. */
export const CUSTOM_FORM = {
  label: "Tell us what you need",
  title: "Describe the job, and get a quote.",
  subtitle:
    "Say what the Suite would need to do differently, or what you need built. Robert replies within one working day.",
  placeholder: "What should the system do that a ready product does not? What do you use today?",
  send: "Ask for a quote",
  reassurance: "No charge and no commitment. Every quote is in writing, before any work starts.",
};
