// The routing table, kept free of React and of the browser so the Worker can
// import it too.
import { getSolutionBySlug } from "../components/solutions/solutionsData";
import type { Solution } from "../components/solutions/solutionsData";
import { getIndustry, getModule, type Industry, type SuiteModule } from "../data/suite";

/** Which page a pathname resolves to. */
export type Page =
  | { type: "home" }
  | { type: "flyer" }
  | { type: "testimonial" }
  | { type: "invoicenow" }
  | { type: "singpass" }
  | { type: "charities" }
  | { type: "updates" }
  | { type: "suite" }
  | { type: "suite-module"; module: SuiteModule }
  | { type: "industry"; industry: Industry }
  | { type: "grants" }
  | { type: "custom" }
  | { type: "explorer" }
  | { type: "animation" }
  | { type: "explainers" }
  | { type: "renovation" }
  | { type: "solutions-index" }
  | { type: "solution-page"; solution: Solution };

const SOLUTION_PATH = /^\/solutions\/([a-z0-9-]+)$/;
const MODULE_PATH = /^\/suite\/([a-z0-9-]+)$/;
const INDUSTRY_PATH = /^\/industries\/([a-z0-9-]+)$/;

/**
 * Resolve a pathname to a page. Pure — no React, no history access — so the
 * same routing table serves the client (lib/router's useCurrentPage) and the
 * Worker, which writes each page's title and description into the HTML it
 * serves (worker/locale-markup.ts).
 *
 * An unknown path, including a /solutions/<slug> with no matching solution,
 * falls through to the homepage rather than erroring.
 */
export function resolvePage(pathname: string): Page {
  if (pathname === "/solutions") {
    return { type: "solutions-index" };
  }

  // The digital flyer: the one page every bio link and campaign points at.
  if (pathname === "/flyer") {
    return { type: "flyer" };
  }

  // Where clients leave a testimonial. Unlisted: reached by a link we send.
  if (pathname === "/testimonial") {
    return { type: "testimonial" };
  }

  // InvoiceNow explainer and the client-side PINT SG invoice demo.
  if (pathname === "/invoicenow") {
    return { type: "invoicenow" };
  }

  // Singpass FAPI 2.0: the deadline, a working demo, and the upgrade offer.
  if (pathname === "/singpass") {
    return { type: "singpass" };
  }

  // Grants for charities and social service agencies, and the quote offer.
  if (pathname === "/charities") {
    return { type: "charities" };
  }

  // What the quarterly update contains, and the sign-up.
  if (pathname === "/updates") {
    return { type: "updates" };
  }

  // StarTech Suite: all parts, then one page per part, per industry.
  if (pathname === "/suite") {
    return { type: "suite" };
  }

  const moduleMatch = pathname.match(MODULE_PATH);
  const suiteModule = moduleMatch && getModule(moduleMatch[1]);
  if (suiteModule) {
    return { type: "suite-module", module: suiteModule };
  }

  const industryMatch = pathname.match(INDUSTRY_PATH);
  const industry = industryMatch && getIndustry(industryMatch[1]);
  if (industry) {
    return { type: "industry", industry };
  }

  // What each grant pays, and how applying works.
  if (pathname === "/grants") {
    return { type: "grants" };
  }

  // 3D and CAD: drawings and interactive 3D models.
  if (pathname === "/3d") {
    return { type: "explorer" };
  }

  // Animation and films: its own page, for brands, events and public spaces.
  if (pathname === "/animation") {
    return { type: "animation" };
  }

  // 3D explainers, with the beating heart that opens.
  if (pathname === "/explainers") {
    return { type: "explainers" };
  }

  // 3D drawings, cutting list and quote for renovation firms.
  if (pathname === "/renovation") {
    return { type: "renovation" };
  }

  // Customising the Suite, and custom builds.
  if (pathname === "/custom") {
    return { type: "custom" };
  }

  const match = pathname.match(SOLUTION_PATH);
  if (match) {
    const solution = getSolutionBySlug(match[1]);
    if (solution) {
      return { type: "solution-page", solution };
    }
  }

  return { type: "home" };
}
