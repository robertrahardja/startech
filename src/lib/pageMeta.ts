// The title and description of every page, and which pages search engines
// should list. The Worker writes them into the HTML it serves, so crawlers
// and link previews (which do not run the app) see the right ones; the app
// sets the same title after a client-side navigation.
//
// English only for now: a translated page is served with its English title
// and description until the Worker learns the other locales.
//
// The homepage and the StarTech Suite pages are written in English only so
// far (src/data/suite.ts). Under a locale prefix they show English content,
// so they are marked englishOnly: their canonical URL is the English one,
// they announce no translations (hreflang), and the sitemap lists them once.

import { EXPLORER } from "../data/explorer";
import { en } from "../i18n/en";
import { SOLUTIONS } from "../components/solutions/solutionsData";
import { CUSTOM, GRANTS_PAGE, INDUSTRIES, MODULES, SUITE_PAGE } from "../data/suite";
import { SITE_NAME, TAGLINE } from "./site";
import { plainProductText } from "./productLinks";
import type { Page } from "./routes";

const DEFAULT_TITLE = `${SITE_NAME} | ${TAGLINE}`;

const DEFAULT_DESCRIPTION =
  "StarTech Suite: bookings, jobs, rosters, vehicles, case records, an AI assistant and whatever else your business needs, in one system. Grants can pay up to half, and up to 80% for charities.";

// The /solutions heading and lead, as SolutionsIndex shows them.
const SOLUTIONS_TITLE = "Working demos";
const SOLUTIONS_DESCRIPTION =
  "Each demo runs on sample data, so you can see it work before you talk to us. Any of them can become part of a system built around your own business.";

interface PageMeta {
  title: string;
  description: string;
  /** The page's own path without a locale prefix: what canonical names. */
  route: string;
  /** False keeps the page out of search results and the sitemap. */
  indexable: boolean;
  /** The content is English in every locale (see the note above). */
  englishOnly?: boolean;
}

const titled = (name: string) => `${name} · ${SITE_NAME}`;

/** Product names in the copy may carry link marks ("{Fleet}"); titles and meta are plain. */
export function pageMeta(page: Page): PageMeta {
  const meta = pageMetaWithMarks(page);
  return { ...meta, title: plainProductText(meta.title), description: plainProductText(meta.description) };
}

function pageMetaWithMarks(page: Page): PageMeta {
  switch (page.type) {
    case "home":
      return { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, route: "/", indexable: true, englishOnly: true };
    case "suite":
      return { title: titled("StarTech Suite"), description: SUITE_PAGE.description, route: "/suite", indexable: true, englishOnly: true };
    case "suite-module":
      return {
        title: titled(`StarTech ${page.module.name}: ${page.module.category}`),
        description: page.module.description,
        route: `/suite/${page.module.slug}`,
        indexable: true,
        englishOnly: true,
      };
    case "industry":
      return {
        title: titled(`${page.industry.name}: StarTech Suite`),
        description: page.industry.description,
        route: `/industries/${page.industry.slug}`,
        indexable: true,
        englishOnly: true,
      };
    case "grants":
      return { title: titled("Grants for StarTech Suite"), description: GRANTS_PAGE.description, route: "/grants", indexable: true, englishOnly: true };
    case "custom":
      return { title: titled("Customising and custom builds"), description: CUSTOM.description, route: "/custom", indexable: true, englishOnly: true };
    case "explorer":
      return { title: titled("3D product explorer"), description: EXPLORER.intro, route: "/3d", indexable: true, englishOnly: true };
    case "solutions-index":
      return { title: titled(SOLUTIONS_TITLE), description: SOLUTIONS_DESCRIPTION, route: "/solutions", indexable: true };
    case "solution-page":
      return {
        title: titled(page.solution.title),
        description: page.solution.tagline,
        route: `/solutions/${page.solution.slug}`,
        indexable: true,
      };
    case "flyer":
      return { title: titled(en.flyer.headline), description: en.flyer.who, route: "/flyer", indexable: true };
    case "invoicenow":
      return { title: titled(en.invoicenow.eyebrow), description: en.invoicenow.lead, route: "/invoicenow", indexable: true };
    case "singpass":
      return { title: titled(en.singpass.eyebrow), description: en.singpass.intro, route: "/singpass", indexable: true };
    case "charities":
      return { title: titled(en.charities.eyebrow), description: en.charities.intro, route: "/charities", indexable: true };
    case "updates":
      return { title: titled(en.updates.title), description: en.updates.intro, route: "/updates", indexable: true };
    // Reached only by a link we send to clients, so it stays unlisted.
    case "testimonial":
      return { title: titled(en.testimonial.eyebrow), description: en.testimonial.intro, route: "/testimonial", indexable: false };
  }
}

/** Routes whose content is English in every locale: listed once, in English. */
export const ENGLISH_ONLY_ROUTES = [
  "/",
  "/suite",
  ...MODULES.map((m) => `/suite/${m.slug}`),
  ...INDUSTRIES.map((i) => `/industries/${i.slug}`),
  "/grants",
  "/custom",
];

/** Every translated route the sitemap lists, before locale prefixes. */
export const INDEXED_ROUTES = [
  "/solutions",
  "/flyer",
  "/invoicenow",
  "/singpass",
  "/charities",
  "/updates",
  ...SOLUTIONS.map((s) => `/solutions/${s.slug}`),
];
