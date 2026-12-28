/**
 * StarTech Suite: every module, bundle, industry, grant and the copy of the
 * pages built from them (the homepage, /suite, /suite/<module>,
 * /industries/<industry>, /grants and /custom).
 *
 * No dollar amounts on the website (Robert, 29 Nov 2026: "you can put
 * percentages but not absolute dollar numbers because every one is
 * different"). Prices are quoted for each client; the pages say who pays
 * what share (EDGE up to 50%, charity grants up to 80%). The prices
 * themselves stay in startech_suite docs/01-products.md and the quotes.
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
 * - No S$ amounts, and no grant caps in dollars: percentages only.
 * - School Rosters prices are "quoted per school"; other Rosters buyers get
 *   "price on request". Customisation is "quoted per job" (no day rate yet).
 * - One person builds and supports everything: never "our team".
 *
 * English only for now. Pages built from this file show an "English only"
 * note in the other six languages (see components/suite/ui.tsx).
 */

/** How every part, bundle and custom job is priced: a quote for each client. */
const QUOTED = "Quoted for you";

/** Office users the monthly fee covers; workers on the phone link are free. */
const MONTHLY_OFFICE_USERS = 15;

export type ModuleSlug =
  | "assist"
  | "care"
  | "bookings"
  | "dispatch"
  | "fleet"
  | "rosters"
  | "reports"
  | "sites";

/** One row of a price list. No amounts: how it is priced, and the grant share. */
export interface PriceLine {
  /** Who it is for, or which size. */
  who: string;
  /** What it covers, when that needs saying. */
  scope?: string;
  /** How it is priced: "Quoted for you", "Quoted per school". */
  price: string;
  /** The grant that applies, by name. */
  grant?: string;
  /** The most that grant pays, e.g. "Up to 80%". */
  share?: string;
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
  /** The homepage card's last line: the grant share or how it is bought. */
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

const TSS_NAME = "NCSS Transformation Sustainability Scheme (Green Lane)";
const CCF_NAME = "Charities Capability Fund";
const CCF_SHARE = `${CCF_NAME}: 80% of the first year, 50% of years 2 and 3`;
const EDGE_NAME = "EDGE Grant";
const EDGE_BACK = "Up to 50% back with EDGE";
const EIS_NOTE =
  "Companies: there is no grant, but under the Enterprise Innovation Scheme qualifying AI spending can earn a 400% tax deduction, up to a yearly limit (years of assessment 2027 and 2028). Ask your accountant whether yours qualifies.";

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
    priceHint: "Agencies: grants up to 80%",
    forWho: [
      "Companies that handle recurring correspondence and internal policy questions",
      "Social service agencies",
      "Charities with a high volume of enquiries",
    ],
    problem:
      "Staff spend hours locating policies and rewriting standard correspondence, and the quality of an answer depends on individual knowledge rather than a shared, reliable source.",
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
      { who: "Companies: small", scope: "One job, one set of documents", price: QUOTED },
      {
        who: "Companies: standard",
        scope: "Requests from your inbox or a web form, or a link to one of your systems",
        price: QUOTED,
      },
      {
        who: "Companies: large",
        scope: "Links to two systems, or several teams",
        price: QUOTED,
      },
      {
        who: "Social service agencies",
        scope: "Up to 30 staff, with a usage limit set out in the quote",
        price: QUOTED,
        grant: TSS_NAME, share: "Up to 80%",
      },
    ],
    priceNotes: [
      EIS_NOTE,
      "{Assist} is a tool for your own staff, not a chatbot for your customers.",
    ],
    related: ["care", "bookings", "reports"],
    description:
      "StarTech Assist: an AI assistant that drafts letters from your templates and answers staff questions from your own files. Agencies: grants up to 80%.",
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
    priceHint: "Agencies: grants up to 80%",
    forWho: [
      "Social service agencies",
      "Residential and care homes",
      "Charities providing direct services",
    ],
    problem:
      "Case information is spread across documents and spreadsheets, which makes it difficult to see caseloads, track progress and report to funders.",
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
        price: QUOTED,
        grant: TSS_NAME, share: "Up to 80%",
      },
      { who: "Other charities and homes", price: QUOTED },
    ],
    priceNotes: ["Your data can be kept in Singapore."],
    related: ["bookings", "assist", "reports"],
    description:
      "StarTech Care: case and care records for agencies, homes and charities. Intake, case notes, care plans and case allocation. Agencies: grants up to 80%.",
  },
  {
    slug: "bookings",
    name: "Bookings",
    category: "Bookings, visitors and attendance",
    addOn: false,
    headline: "People sign up online, get reminders and check in with a QR code.",
    plain:
      "StarTech Bookings lets people register online, sends reminders and checks them in with a QR code, so attendance is recorded without manual entry.",
    card: "Online registration, automated reminders and QR check-in, with attendance recorded automatically.",
    priceHint: "Charities: grants up to 80%",
    forWho: [
      "Charities and social service agencies",
      "Tuition and enrichment centres",
      "Clinics",
      "Schools",
    ],
    problem:
      "Registrations arrive through forms, calls and messages and are consolidated by hand, which takes staff time and leads to missed or duplicate bookings.",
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
        price: QUOTED,
        grant: CCF_SHARE, share: "Up to 80%",
      },
      {
        who: "Charities: full version",
        scope: "Bookings, volunteers, hours, QR attendance and reports",
        price: QUOTED,
        grant: CCF_SHARE, share: "Up to 80%",
      },
      {
        who: "Social service agencies",
        price: QUOTED,
        grant: TSS_NAME, share: "Up to 80%",
      },
      {
        who: "Tuition centres",
        scope: "With {Reports} and invoices, setup and the first 12 months",
        price: QUOTED,
        grant: EDGE_NAME, share: "Up to 50%",
      },
      {
        who: "Transport and field service firms",
        scope: "With {Dispatch} (and {Fleet}), setup and the first 12 months",
        price: QUOTED,
        grant: EDGE_NAME, share: "Up to 50%",
      },
    ],
    priceNotes: [],
    related: ["dispatch", "reports", "care"],
    description:
      "StarTech Bookings: online sign-ups, reminders, QR check-in and attendance reports. Grants up to 80% for charities, and up to 50% with EDGE.",
  },
  {
    slug: "dispatch",
    name: "Dispatch",
    category: "Jobs and dispatch",
    addOn: false,
    headline: "Every job on one screen, and on your workers' phones.",
    plain:
      "StarTech Dispatch shows every job or trip on one screen. Assign it to a driver or technician, who receives it on their phone, and track it through to completion.",
    card: "Every job or trip on one screen, sent to drivers and technicians on their phones and tracked to completion.",
    priceHint: EDGE_BACK,
    forWho: [
      "Chauffeur and transport operators",
      "Air-conditioning, M&E and cleaning service providers",
      "Pest control companies",
      "Logistics companies",
    ],
    problem: "Jobs are assigned by phone and messaging apps with no single view of the schedule, so bookings are missed and status updates depend on follow-up calls.",
    version1: [
      "Bookings from your customers or a booking portal, shown as jobs on a live board.",
      "Assign and reassign drivers or technicians. Each gets a job link on their phone: accept, on the way, arrived, done, with photo proof.",
      "Rate cards, and invoices with a PayNow QR code that go to Xero.",
      "With {Fleet} switched on, a driver or vehicle whose papers have expired cannot be assigned.",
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
        scope: "StarTech Suite with {Fleet}: {Bookings}, {Dispatch} and {Fleet}, setup and the first 12 months",
        price: QUOTED,
        grant: EDGE_NAME, share: "Up to 50%",
      },
      {
        who: "Field service firms",
        scope: "{Bookings} and {Dispatch}, with {Fleet} if you run vans, setup and the first 12 months",
        price: QUOTED,
        grant: EDGE_NAME, share: "Up to 50%",
      },
    ],
    priceNotes: ["{Dispatch} is sold in a bundle."],
    related: ["fleet", "bookings", "reports"],
    description:
      "StarTech Dispatch: every job on one screen and on each worker's phone, with rate cards and PayNow invoices. Up to 50% back with the EDGE Grant.",
  },
  {
    slug: "fleet",
    name: "Fleet",
    category: "Vehicles and drivers",
    addOn: false,
    headline: "Know which vehicles and drivers are ready, before any document expires.",
    plain:
      "StarTech Fleet keeps vehicle and driver records in one place, alerts you before any licence, road tax or insurance expires, and shows availability at a glance.",
    card: "Vehicle and driver records in one place, with expiry alerts and availability at a glance.",
    priceHint: EDGE_BACK,
    forWho: [
      "Chauffeur and transport operators",
      "Logistics companies",
      "Field service companies operating vans",
      "Tour and school bus operators",
    ],
    problem:
      "Licence, road tax and insurance expiry dates are tracked manually, so a lapse is often discovered only after a job has been assigned.",
    version1: [
      "Vehicle records: plate, model, seats, road tax, insurance, inspection and servicing dates.",
      "Driver records, your own and your partners': licences, including the vocational licence (PDVL), and when they expire.",
      "Alerts before any document expires. With {Dispatch} enabled, a driver or vehicle with expired documents cannot be assigned.",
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
        scope: "StarTech Suite with {Fleet}: {Bookings}, {Dispatch} and {Fleet}, setup and the first 12 months",
        price: QUOTED,
        grant: EDGE_NAME, share: "Up to 50%",
      },
      {
        who: "Field service firms with vans",
        scope: "{Bookings}, {Dispatch} and {Fleet}, setup and the first 12 months",
        price: QUOTED,
        grant: EDGE_NAME, share: "Up to 50%",
      },
    ],
    priceNotes: ["{Fleet} is sold in a bundle."],
    related: ["dispatch", "bookings", "reports"],
    description:
      "StarTech Fleet: vehicle and driver records, alerts before licences, road tax or insurance expire, and who is free when. Up to 50% back with the EDGE Grant.",
  },
  {
    slug: "rosters",
    name: "Rosters",
    category: "Shifts and duties",
    addOn: false,
    headline: "Fair rosters and relief cover, planned according to your rules.",
    plain:
      "StarTech Rosters plans duties and shifts according to your rules, proposes cover when a staff member is absent, and reports how the workload is shared.",
    card: "Duties and shifts planned to your rules, cover proposed for absences, and a workload report.",
    priceHint: "Schools: quoted per school",
    forWho: [
      "Schools: relief planning and examination duties",
      "F&B and retail operators",
      "Security and cleaning service providers",
      "Residential and care homes",
    ],
    problem:
      "Rosters are compiled manually, workloads are distributed unevenly, and last-minute gaps are filled through phone calls.",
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
      "StarTech Reports puts your numbers on one screen: donors, attendance, jobs and money, from the other parts of the {Suite}. For charities it includes a donor database.",
    card: "Donors, attendance, jobs and money on one screen, instead of spreadsheets rebuilt every month.",
    priceHint: "Charities: grants up to 80%",
    forWho: [
      "Charities",
      "Social service agencies",
      "Organisations using other StarTech Suite modules",
    ],
    problem: "Reports for management, boards and funders are compiled by hand each month from separate spreadsheets.",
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
        price: QUOTED,
        grant: CCF_SHARE, share: "Up to 80%",
      },
      {
        who: "Social service agencies",
        scope: "Your numbers on one screen",
        price: QUOTED,
        grant: TSS_NAME, share: "Up to 80%",
      },
      {
        who: "Tuition centres",
        scope: "With {Bookings} and invoices, setup and the first 12 months",
        price: QUOTED,
        grant: EDGE_NAME, share: "Up to 50%",
      },
    ],
    priceNotes: [
      "Under Green Lane, a donor system counts only as an upgrade to one the agency already uses.",
    ],
    related: ["bookings", "care", "assist"],
    description:
      "StarTech Reports: donors, attendance, jobs and money on one screen, with a donor database for charities. Grants up to 80% for charities and agencies.",
  },
  {
    slug: "sites",
    name: "Sites",
    category: "Websites",
    addOn: true,
    headline: "A clear, fast website that people can find and use on their phones.",
    plain:
      "StarTech Sites builds a clear, fast website of 5 to 8 pages that people can find and use on their phones, with the first year of hosting.",
    card: "A clear, fast, mobile-friendly website of 5 to 8 pages, including the first year of hosting.",
    priceHint: "Charities: 80% from a grant",
    forWho: [
      "Organisations that need a new or refreshed website",
      "Charities applying for the Charities Capability Fund",
    ],
    problem: "An outdated website, or none at all, makes it harder for clients, partners and funders to find and trust your organisation.",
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
        price: QUOTED,
        grant: `${CCF_NAME}, for a new website`, share: "80%",
      },
      { who: "Other organisations", price: QUOTED },
    ],
    priceNotes: [
      "The Charities Capability Fund pays 80% of a new website, within the fund's limit, for charities below the fund's size limit.",
    ],
    related: ["bookings", "reports", "assist"],
    description:
      "StarTech Sites: a clear, fast, mobile-friendly website of 5 to 8 pages, including the first year of hosting. Charities: up to 80% from a grant.",
  },
];

export function getModule(slug: string): SuiteModule | undefined {
  return MODULES.find((m) => m.slug === slug);
}

/** The bundles StarTech quotes for EDGE: setup and the first 12 months. */
export const BUNDLES = [
  {
    name: "StarTech Suite with {Fleet}",
    who: "Chauffeur and transport firms",
    modules: ["bookings", "dispatch", "fleet"] as ModuleSlug[],
    industry: "transport" as IndustrySlug,
  },
  {
    name: "StarTech Suite: {Bookings} and {Dispatch}",
    who: "Field service firms (add {Fleet} if you run vans)",
    modules: ["bookings", "dispatch"] as ModuleSlug[],
    industry: "field-service" as IndustrySlug,
  },
  {
    name: "StarTech Suite: {Bookings} and {Reports}",
    who: "Tuition centres",
    modules: ["bookings", "reports"] as ModuleSlug[],
    industry: "schools" as IndustrySlug,
  },
];

/** What every bundle includes, and what it costs from month 13. */
export const BUNDLE_TERMS = {
  includes:
    "Each bundle quote covers setup with your data, staff training and the first 12 months. Invoices with a PayNow QR code, sent to Xero, come with every bundle.",
  monthlyUsers: `For up to ${MONTHLY_OFFICE_USERS} office users. Drivers and field staff who use the phone link are free.`,
  monthly: `From month 13, each bundle has a monthly fee for up to ${MONTHLY_OFFICE_USERS} office users. Drivers and field staff who use the phone link are free.`,
  monthlyCovers: "It covers hosting, backups, updates, support, and a full export of your data at any time.",
  monthlyGrant: "Grants do not cover the monthly fee.",
  erp: "A bundle is an ERP: one system that runs your bookings, jobs and invoices together, so nothing is typed twice. Because it covers three or more parts of your business, it can qualify for the EDGE grant, which pays up to half.",
};

export const PRICES_FINAL =
  "Every price is quoted for you, because every organisation is different. StarTech is not GST-registered, so the price in your quote is final: no GST is added. Invoices are due within 7 days.";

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

const EDGE_LINE: PriceLine = {
  who: "Setup, training and the first 12 months",
  price: QUOTED,
  grant: EDGE_NAME,
  share: "Up to 50%",
};

const moduleLine = (slug: ModuleSlug, index: number): PriceLine => {
  const line = getModule(slug)!.prices[index];
  return { ...line, who: `{${getModule(slug)!.name}}: ${line.who.toLowerCase()}` };
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "charities",
    name: "Charities and social services",
    tile: "Case records, sign-ups and an AI assistant for staff.",
    tileModules: "{Care}, {Bookings} and {Assist}, plus {Reports} and {Sites}",
    tilePrice: "Grants up to 80%",
    eyebrow: "Charities and social services",
    headline: "Case records, sign-ups and an AI assistant, with grants up to 80%.",
    intro:
      "For charities, social service agencies and care homes. Start with {Care}, {Bookings} and {Assist}, and add {Reports} and {Sites} as needed. Two grants can fund up to 80% of the cost, and StarTech prepares the quotation your application requires.",
    problems: [
      "Case notes kept in separate documents and spreadsheets",
      "Registrations collected by form and message, then consolidated by hand",
      "Standard letters rewritten from scratch",
      "Board and funder reports compiled manually each month",
    ],
    offers: [
      {
        title: "Social service agencies",
        body: `The ${TSS_NAME} pays up to 80%, for up to 3 years. One quote is enough: StarTech's. Applications for this round close on 31 January 2027.`,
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
        body: `The ${CCF_NAME} pays 80% of the first year and 50% of years 2 and 3, within the fund's limit. Applications close on 31 January 2027.`,
        modules: ["bookings", "reports", "sites"],
        prices: [moduleLine("bookings", 0), moduleLine("bookings", 1), moduleLine("reports", 0), moduleLine("sites", 0)],
      },
    ],
    customise: [
      "Your intake questions and care plan format",
      "Your sign-up forms, volunteer roles and reminders",
      "Your letter templates and the files {Assist} answers from",
      "The numbers your board and funders ask for",
    ],
    notes: [
      "Your data can be kept in Singapore.",
      "{Care} for other charities and homes: price on request.",
    ],
    bundle: "none",
    offerSub: "Each part is priced on its own, over 3 years, with the grant that fits you.",
    more: { label: "How the two charity grants work, step by step", href: "/charities" },
    description:
      "Case records, sign-ups and an AI staff assistant for charities and social service agencies, from StarTech Suite. NCSS and Charities Capability Fund grants pay up to 80%.",
  },
  {
    slug: "transport",
    name: "Chauffeurs and transport",
    tile: "Bookings, trips and drivers in one system: StarTech Suite with {Fleet}.",
    tileModules: "{Bookings}, {Dispatch} and {Fleet}",
    tilePrice: EDGE_BACK,
    eyebrow: "Chauffeurs and transport",
    headline: "StarTech Suite with {Fleet}: bookings, trips and drivers in one system.",
    intro:
      "For chauffeur, limousine and transport operators. Clients book online, your team assigns each trip, drivers receive it on their phones, and no driver or vehicle with expired documents can be dispatched.",
    problems: [
      "Bookings received across phone, email and messaging apps",
      "Trips assigned through group chats",
      "Lapsed PDVL, road tax or insurance discovered too late",
      "Invoices prepared manually at month end",
    ],
    offers: [
      {
        title: "StarTech Suite with {Fleet}",
        body: "{Bookings}, {Dispatch} and {Fleet}, with invoices that carry a PayNow QR code and go to Xero.",
        modules: ["bookings", "dispatch", "fleet"],
        prices: [EDGE_LINE],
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
      "StarTech Suite with {Fleet}: bookings, trips, vehicle and driver records in one system, for chauffeur and transport firms. The EDGE Grant can pay up to 50%.",
  },
  {
    slug: "field-service",
    name: "Field service",
    tile: "Jobs, technicians and invoices in one system.",
    tileModules: "{Bookings} and {Dispatch}, plus {Fleet} for vans",
    tilePrice: EDGE_BACK,
    eyebrow: "Field service",
    headline: "Jobs, technicians and invoices in one system.",
    intro:
      "For air-conditioning, M&E, cleaning and pest control service providers. Clients book, your team assigns each job, technicians receive it on their phones and record photo proof, and invoices are issued with a PayNow QR code.",
    problems: [
      "Jobs assigned by phone and messaging apps",
      "No clear view of technicians' locations and progress",
      "Proof of work scattered across chat threads",
      "Invoices prepared manually",
    ],
    offers: [
      {
        title: "StarTech Suite: {Bookings} and {Dispatch}",
        body: "Add {Fleet} at the same price if you run vans. Invoices carry a PayNow QR code and go to Xero.",
        modules: ["bookings", "dispatch", "fleet"],
        prices: [EDGE_LINE],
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
      "Bookings, jobs on technicians' phones and PayNow invoices in one system, for aircon, M&E, cleaning and pest control firms. The EDGE Grant can pay up to 50%.",
  },
  {
    slug: "schools",
    name: "Schools and tuition centres",
    tile: "Class sign-ups for tuition centres, and relief and exam duty rosters for schools.",
    tileModules: "{Bookings} and {Reports}; {Rosters} for schools",
    tilePrice: "Tuition: up to 50% back with EDGE. Schools: quoted per school",
    eyebrow: "Schools and tuition centres",
    headline: "Class sign-ups for tuition centres, and fair relief rosters for schools.",
    intro:
      "Tuition and enrichment centres manage registrations, attendance and invoicing in one system. Schools plan relief cover and examination duties according to their own rules.",
    problems: [
      "Registrations and attendance tracked in chat groups and spreadsheets",
      "Fee collection followed up manually",
      "Relief timetables prepared manually each morning",
      "Examination duties distributed unevenly",
    ],
    offers: [
      {
        title: "Tuition centres",
        body: "{Bookings} and {Reports}, with invoices that carry a PayNow QR code.",
        modules: ["bookings", "reports"],
        prices: [EDGE_LINE],
      },
      {
        title: "Schools",
        body: "{Rosters} for relief planning and exam duties. Schools buy through GeBIZ quotations, and data is kept in Singapore.",
        modules: ["rosters"],
        prices: [{ who: "{Rosters}", price: "Quoted per school" }],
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
      "Tuition centres buy a bundle, and an EDGE grant can pay up to half of it. Schools buy {Rosters} through a GeBIZ quotation.",
    description:
      "Class sign-ups, attendance and invoices for tuition centres, with up to 50% back from the EDGE Grant, and relief and exam duty rosters for schools, quoted per school.",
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
    body: "When nothing fits, StarTech builds it on the same base, so {Suite} parts can be added later.",
    price: "Quoted per project.",
  },
];

/** The two lines every Suite page repeats: what exists today, and when. */
export const STATUS = {
  short: "Designed and priced. Built after your approval.",
  long: "Every part is designed and priced. It is built and set up for you after you approve the quote, and goes live on an agreed date.",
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
      "It supports up to 12 months of software, at up to 50% of the cost, within the grant's yearly limit.",
      "Only for work not yet started or paid for when you apply.",
      "The monthly fee from month 13 is not covered.",
    ],
    examples: [
      "StarTech Suite with {Fleet}, for chauffeur and transport firms",
      "Field service: {Bookings} and {Dispatch}",
      "Tuition centres: {Bookings} and {Reports}",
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
      "Up to 80% of each tool, within the scheme's limit per tool.",
      "One quote is enough: StarTech's, on NCSS's own template. There is no list of approved vendors.",
      "For agencies running at least 2 years, with a valid OHFSS assessment.",
      "Applications for this round close on 31 January 2027 and reopen on 1 April 2027.",
    ],
    examples: [
      "{Care}: case and care records",
      "{Assist}: AI staff assistant",
      "{Bookings}: sign-ups and attendance",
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
    body: "It pays 80% of the first year and 50% of years 2 and 3, within the fund's limit.",
    points: [
      "Booking, volunteer, donor and case management systems, and AI productivity tools. One quote is enough: StarTech's.",
      "80% of a new website, within the fund's limit, for charities below the fund's size limit.",
      "Applications close on 31 January 2027.",
    ],
    examples: [
      "Online sign-ups for a small charity",
      "A new website",
      "Donor database and reports",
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
  { lead: "Live on an agreed date", detail: "Once approved: setup with your data, and training for your staff." },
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
      "You work directly with Robert Rahardja, StarTech's Managing Director, from the first conversation through setup and support. There are no hand-offs between sales and delivery teams.",
  },
  {
    lead: "Your data in Singapore when you need it",
    detail: "When your rules require it, as for schools and social service agencies, your data is kept in Singapore.",
  },
  {
    lead: "Live on an agreed date",
    detail: "Once you approve the quote, and your grant if you use one, your system is set up with your data and your staff are trained.",
  },
];

/** The steps from the first call to a working system. */
export const HOW_STEPS = [
  { lead: "Preview call", detail: "Twenty minutes. See the planned screens and say how you work." },
  { lead: "Fixed quote", detail: "The parts you need, any customising, and the grant that fits." },
  { lead: "Approval", detail: "Yours, and the grant body's if you apply for one." },
  { lead: "Setup and training", detail: "Your data moved in and your staff trained before go-live." },
  { lead: "Support", detail: "Updates, backups and help from the same person." },
];

/** The homepage FAQ. */
export const FAQ = [
  {
    q: "Is StarTech Suite ready to use today?",
    a: "Not yet. Every part is designed and priced. It is built and set up for you after you approve the quote, and goes live on an agreed date. In the preview call you see the planned screens, each marked as a preview.",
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
    a: `Bundles include setup and the first 12 months. From month 13 there is a monthly fee for up to ${MONTHLY_OFFICE_USERS} office users; drivers and field staff who use the phone link are free. It covers hosting, backups, updates, support and a full export of your data at any time. Prices for charities and agencies are set out over 3 years.`,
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
  eyebrow: "Custom software",
  headline: "Software built around how your organisation works.",
  intro:
    "StarTech designs and builds systems around your processes, your rules and your reporting. Proven modules from the {Suite} shorten delivery and lower cost, and anything new is built on the same base.",
  customised: {
    title: "Customised",
    body: "The {Suite}, changed to fit you. It goes into the same quote as the parts you switch on.",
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
    body: "When nothing in the {Suite} fits, StarTech builds the system you need on the same base, so {Suite} parts can be added later without starting again.",
    points: [
      "A written scope and a fixed quote before any work starts",
      "Built and supported by the same person who scoped it",
      "{Suite} parts can be switched on later, on the same records",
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
    eyebrow: "Custom software · Singapore",
    headline: "Custom software, built around how you work.",
    sub: "StarTech Innovation designs and builds systems around your processes, your rules and your reporting. Proven modules from StarTech Suite, from bookings and case records to rostering, dispatch and analytics, shorten delivery and lower cost. From a focused improvement to a complete enterprise system.",
    primary: PREVIEW.label,
    secondary: "How a custom build works",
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
    title: "Government funding can pay a large share.",
    sub: "Where grants or subsidies are available, StarTech prepares the proposal and documents your application needs. In Singapore, these grants are shown below. Nothing is started, invoiced or paid before you apply.",
    more: "How each grant works",
  },
  how: {
    eyebrow: "How StarTech works",
    title: "One person, from the first call to support.",
  },
  work: {
    eyebrow: "Proof of build skill",
    title: "What StarTech has built before.",
    sub: "The {Suite} is new; the skill behind it is not. Two client systems and one internal build, described the way a business owner would describe them. Client names are withheld.",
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
    "Charities and social services: {Care}, {Bookings} and {Assist}, plus {Reports} and {Sites}, priced per part over 3 years, with grants up to 80%.",
  description:
    "StarTech Suite: one system for everything your business runs on. Eight ready parts, from bookings, jobs and rosters to case records and an AI assistant, and anything else built in. Grants can pay up to half.",
};

export const GRANTS_PAGE = {
  eyebrow: "Grants",
  headline: "What a Singapore grant can pay.",
  intro:
    "Grants can pay up to half of a new system for companies, and up to 80% for charities and social service agencies. You apply; StarTech prepares the quotation your application needs.",
  examplesLabel: "For example",
  stepsTitle: "From the first call to the grant paid",
  rulesTitle: "Good to know before you apply",
  eis: "Not a grant, but worth asking your accountant about: under the Enterprise Innovation Scheme, qualifying AI spending, such as StarTech Assist for a company, can earn a 400% tax deduction, up to a yearly limit (years of assessment 2027 and 2028). Spending a grant has paid for does not count.",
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
    "Which processes does your team handle manually today, and which modules are you interested in: bookings, jobs, vehicles, rosters, case records, reports or the AI assistant?",
  send: PREVIEW.label,
  reassurance:
    "No charge and no commitment. The preview shows the planned screens, each marked as a preview: the parts are built after you approve a quote.",
};

/** The contact form on /custom. */
export const CUSTOM_FORM = {
  label: "Tell us what you need",
  title: "Describe the job, and get a quote.",
  subtitle:
    "Say what the {Suite} would need to do differently, or what you need built. Robert replies within one working day.",
  placeholder: "What should the system do that a ready product does not? What do you use today?",
  send: "Ask for a quote",
  reassurance: "No charge and no commitment. Every quote is in writing, before any work starts.",
};
