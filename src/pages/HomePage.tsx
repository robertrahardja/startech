import CaseStudies from "../components/CaseStudies";
import Contact from "../components/Contact";
import SuiteHero from "../components/suite/SuiteHero";
import {
  Faq,
  GrantsSummary,
  HowItWorks,
  IndustryTiles,
  ModuleCards,
  WaysToBuy,
} from "../components/suite/sections";
import { ArrowLink, EnglishPage, Section, SectionHead, StatusNote } from "../components/suite/ui";
import { HOME, PREVIEW_FORM } from "../data/suite";
import { HOME_VIDEO } from "../data/videos";
import { VideoSection } from "../components/suite/VideoSection";

/**
 * The homepage, built around StarTech Suite (Robert, 29 Nov 2026: the
 * products become the main offer, customisation stays part of it, and the
 * page is "generic enough for all"). Copy and prices: data/suite.ts.
 *
 *   SuiteHero     the headline, the supporting line, Book a preview
 *   Parts         the eight parts, each linking to its page
 *   Ways to buy   Ready, Customised, Custom build
 *   Industries    the four industry pages
 *   Grants        EDGE up to 50%, charity grants up to 80%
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
  return (
    <EnglishPage>
      <SuiteHero />
      <VideoSection video={HOME_VIDEO} id="about-video" />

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
      <GrantsSummary />
      <HowItWorks id="how" />
      <CaseStudies header={HOME.work} />
      <Faq />
      <Contact copy={PREVIEW_FORM} topic="preview" />
    </EnglishPage>
  );
}
