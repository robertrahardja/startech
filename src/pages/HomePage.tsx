import CaseStudies from "../components/CaseStudies";
import Contact from "../components/Contact";
import SuiteHero from "../components/suite/SuiteHero";
import {
  Faq,
  GrantsBand,
  HowItWorks,
  IndustryTiles,
  ModuleCards,
  WaysToBuy,
} from "../components/suite/sections";
import { ArrowLink, EnglishPage, Section, SectionHead, StatusNote } from "../components/suite/ui";
import { useSuite } from "../i18n/suiteText";

/**
 * The homepage, built around StarTech Suite (Robert, 29 Nov 2026: the
 * products become the main offer, customisation stays part of it, and the
 * page is "generic enough for all"). Copy and prices: data/suite.ts.
 *
 *   SuiteHero     the headline, the supporting line, Book a preview
 *   Parts         the eight parts, each linking to its page
 *   Ways to buy   Ready, Customised, Custom build
 *   Industries    the four industry pages
 *   Grants        one line and a link to /grants: no grant claims here
 *                 (Robert, 28 Dec 2026: true for every visitor)
 *   How           one person, data in Singapore, an agreed go-live date
 *   Work          the anonymised case studies, as proof of build skill
 *   FAQ           the questions people ask first
 *   Contact       book a preview
 *
 * Retired from the consultancy homepage: the qualify list, the four
 * practices, the six-sector industries grid, the twelve-week approach, the
 * old objections and the capability deck section.
 */
export default function HomePage() {
  const { HOME, PREVIEW_FORM } = useSuite();
  return (
    <EnglishPage>
      <SuiteHero />

      <Section id="suite">
        <SectionHead label={HOME.modules.eyebrow} title={HOME.modules.title} sub={HOME.modules.sub} />
        <ModuleCards />
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <StatusNote className="" />
          <ArrowLink href="/suite">{HOME.modules.more}</ArrowLink>
        </div>
      </Section>

      <WaysToBuy id="ways" />
      <IndustryTiles />
      <GrantsBand />
      <HowItWorks id="how" />
      <CaseStudies header={HOME.work} />
      <Faq />
      <Contact copy={PREVIEW_FORM} topic="preview" />
    </EnglishPage>
  );
}
