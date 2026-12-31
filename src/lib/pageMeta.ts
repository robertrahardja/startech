// The title and description of every page, and which pages search engines
// should list. The Worker writes them into the HTML it serves, so crawlers
// and link previews (which do not run the app) see the right ones; the app
// sets the same title after a client-side navigation.
//
// The Worker serves every locale with the English title and description
// until it learns the other locales; in the browser, the app passes `tr`
// (the visitor's dictionary, i18n/suiteText) and sets the translated title.
//
// The homepage and the StarTech Suite pages (src/data/suite.ts) are
// translated through the dictionaries in src/i18n/suite/ (26 Dec 2026), so
// they are listed in every locale like the other translated pages.

import { ANIMATION } from "../data/animation";
import { RENOVATION } from "../data/demos";
import { EXPLORER } from "../data/explorer";
import { EXPLAINERS } from "../data/explainers";
import { en } from "../i18n/en";
import { SOLUTIONS } from "../components/solutions/solutionsData";
import { CUSTOM, GRANTS_PAGE, INDUSTRIES, MODULES, SUITE_PAGE } from "../data/suite";
import { SITE_NAME, TAGLINE } from "./site";
import { plainProductText } from "./productLinks";
import type { Page } from "./routes";

const DEFAULT_DESCRIPTION =
  "StarTech Suite: bookings, jobs, rosters, vehicles, case records, an AI assistant and whatever else your business needs, in one system.";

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
  /** Its own link-preview picture, 1200 x 630 (public/assets/); otherwise the site's. */
  shareImage?: { path: string; alt: string };
}

const titled = (name: string) => `${name} · ${SITE_NAME}`;

/** Sentences pageMeta passes through `tr` that are not in the data files
 *  (scripts/suite-strings.mjs collects them for the dictionaries). */
export const META_STRINGS = [TAGLINE, DEFAULT_DESCRIPTION];

const same = (s: string) => s;

/** Whole sentences from the start of `text`, as many as fit in `max` characters
 *  (search engines cut descriptions; works in every language). */
export function leadSentences(text: string, max = 240): string {
  const sentences = text.match(/[^.!?。！？]+[.!?。！？]+\s*/g) ?? [text];
  let out = "";
  for (const s of sentences) {
    if (out && (out + s).trim().length > max) break;
    out += s;
  }
  return out.trim();
}

/**
 * Product names in the copy may carry link marks ("{Fleet}"); titles and meta
 * are plain. `tr` translates the main pages' sentences (the browser passes
 * the visitor's dictionary; the Worker leaves them English).
 */
export function pageMeta(page: Page, tr: (english: string) => string = same): PageMeta {
  const meta = pageMetaWithMarks(page, tr);
  return { ...meta, title: plainProductText(meta.title), description: plainProductText(meta.description) };
}

function pageMetaWithMarks(page: Page, tr: (english: string) => string): PageMeta {
  switch (page.type) {
    case "home":
      return { title: `${SITE_NAME} | ${tr(TAGLINE)}`, description: tr(DEFAULT_DESCRIPTION), route: "/", indexable: true };
    case "suite":
      return { title: titled("StarTech Suite"), description: tr(SUITE_PAGE.description), route: "/suite", indexable: true };
    case "suite-module":
      return {
        title: titled(`StarTech ${page.module.name}: ${tr(page.module.category)}`),
        description: tr(page.module.description),
        route: `/suite/${page.module.slug}`,
        indexable: true,
      };
    case "industry":
      return {
        title: titled(`${tr(page.industry.name)}: StarTech Suite`),
        description: tr(page.industry.description),
        route: `/industries/${page.industry.slug}`,
        indexable: true,
      };
    case "grants":
      return { title: titled(tr("Grants for StarTech Suite")), description: tr(GRANTS_PAGE.description), route: "/grants", indexable: true };
    case "custom":
      return { title: titled(tr("Customising and custom builds")), description: tr(CUSTOM.description), route: "/custom", indexable: true };
    case "explorer":
      return { title: titled(tr("3D drawings, models and explainers")), description: leadSentences(tr(EXPLORER.intro)), route: "/3d", indexable: true };
    case "animation":
      return { title: titled(tr("Animation and films")), description: leadSentences(tr(ANIMATION.intro)), route: "/animation", indexable: true };
    case "explainers":
      return {
        title: titled(tr("3D explainers")),
        description: leadSentences(tr(EXPLAINERS.intro)),
        route: "/explainers",
        indexable: true,
        shareImage: { path: "/assets/explainers/share.png", alt: "A beating heart you can open: 3D explainers by StarTech Innovation" },
      };
    case "renovation":
      return { title: titled(tr("Renovation drawings and quotes")), description: leadSentences(tr(RENOVATION.intro)), route: "/renovation", indexable: true };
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

/** The homepage and the StarTech Suite pages (translated by dictionary). */
export const SUITE_ROUTES = [
  "/",
  "/suite",
  ...MODULES.map((m) => `/suite/${m.slug}`),
  ...INDUSTRIES.map((i) => `/industries/${i.slug}`),
  "/grants",
  "/custom",
  "/3d",
  "/animation",
  "/explainers",
  "/renovation",
];

/** Routes whose content is English in every locale: listed once, in English. */
export const ENGLISH_ONLY_ROUTES: string[] = [];

/** Every translated route the sitemap lists, before locale prefixes. */
export const INDEXED_ROUTES = [
  ...SUITE_ROUTES,
  "/solutions",
  "/flyer",
  "/invoicenow",
  "/singpass",
  "/charities",
  "/updates",
  ...SOLUTIONS.map((s) => `/solutions/${s.slug}`),
];
