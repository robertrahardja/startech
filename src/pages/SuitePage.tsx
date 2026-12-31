import Contact from "../components/Contact";
import { ProductText } from "../components/suite/ProductText";
import Link from "../components/solutions/Link";
import { ModuleCards, WaysToBuy } from "../components/suite/sections";
import { VideoSection } from "../components/suite/VideoSection";
import { Demo3D } from "../components/suite/Demo3D";
import {
  ArrowLink,
  EnglishPage,
  GrantsLink,
  ModulePills,
  PageActions,
  PageIntro,
  PricesFinal,
  Reveal,
  Section,
  SectionHead,
  StatusNote,
} from "../components/suite/ui";
import { useSuite, useTr } from "../i18n/suiteText";

/**
 * /suite: every part, the bundles, and the monthly fee from month 13. No
 * grants: true for every visitor, with one quiet link to /grants under the
 * prices (Robert, 28 Dec 2026).
 */
export default function SuitePage() {
  const { BUNDLES, BUNDLE_TERMS, PREVIEW_FORM, SUITE_PAGE } = useSuite();
  const tr = useTr();
  return (
    <EnglishPage>
      <PageIntro model="suite" eyebrow={SUITE_PAGE.eyebrow} title={SUITE_PAGE.headline} intro={SUITE_PAGE.intro}>
        <PageActions secondary={{ href: "#parts", label: tr("See the ready parts") }} />
        <StatusNote long />
      </PageIntro>

      <Section id="how-it-works">
        <SectionHead
          label={tr("In 3D")}
          title={tr("See how data and money move through it.")}
          sub={tr("Shared records in the middle, the services every module uses around them, the eight modules on the outer ring. Pick a flow, such as a booking or a paid job, to watch each step and the design pattern behind it. Click any module to open its page.")}
        />
        <Reveal className="mt-10">
          <Demo3D src="/demos/suite-flow/index.html" poster="/demos/suite-flow/poster.webp" posterLight="/demos/suite-flow/poster-light.webp" title={tr("How StarTech Suite works: an interactive 3D map of its modules, with data, money and messages moving between them")} cta={tr("Open the 3D map")} sub={tr("Five flows, step by step · works on phones")} />
        </Reveal>
      </Section>

      <VideoSection video="suite" />

      <Section id="parts">
        <SectionHead label={tr("The parts")} title={SUITE_PAGE.partsTitle} />
        <ModuleCards />
      </Section>

      <Section id="bundles">
        <SectionHead label={SUITE_PAGE.bundlesEyebrow} title={SUITE_PAGE.bundlesTitle} sub={BUNDLE_TERMS.erp} />
        <ul className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-3">
          {BUNDLES.map((bundle) => (
            <Reveal as="li" key={bundle.name} className="card flex flex-col rounded-2xl p-6 sm:p-8">
              <span className="text-[11px] font-medium tracking-[0.16em] uppercase text-st-text-muted/80">
                <ProductText>{bundle.who}</ProductText>
              </span>
              <h3 className="mt-3 font-display text-2xl leading-[1.3] tracking-[-0.02em] text-st-text"><ProductText>{bundle.name}</ProductText></h3>
              <div className="mt-4 flex-1">
                <ModulePills slugs={bundle.modules} />
              </div>
              <div className="mt-6 border-t border-st-border pt-4">
                <div className="gradient-text font-display text-3xl leading-none">{tr("Quoted for you")}</div>
                <div className="mt-2 text-[13px] leading-[1.5] text-st-text-muted">
                  {tr("Setup, training and the first 12 months")}
                </div>
              </div>
              <div className="mt-2">
                <ArrowLink href={`/industries/${bundle.industry}`}>{tr("More for this industry")}</ArrowLink>
              </div>
            </Reveal>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-[14px] leading-[1.7] text-st-text-muted"><ProductText>{BUNDLE_TERMS.includes}</ProductText></p>
        <p className="mt-3 max-w-3xl text-[14px] leading-[1.7] text-st-text-muted">
          <ProductText>{SUITE_PAGE.charitiesBundle}</ProductText>{" "}
          <Link href="/industries/charities" className="inline-flex min-h-[44px] items-center text-st-blue-light underline-offset-4 hover:underline">
            {tr("Charities and agencies")}
          </Link>
        </p>
      </Section>

      <Section id="monthly">
        <Reveal className="card grid grid-cols-1 gap-8 rounded-2xl p-6 sm:p-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center">
          <div className="min-w-0">
            <div className="text-[11px] font-medium tracking-[0.16em] uppercase text-st-text-muted/80">{tr("From month 13")}</div>
            <div className="gradient-text mt-3 font-display text-5xl leading-[1.05] tracking-[-0.02em] sm:text-6xl">
              {tr("One monthly fee")}
            </div>
            <div className="mt-2 text-[14px] text-st-text-muted">{tr("for every bundle, set out in your quote")}</div>
          </div>
          <div className="min-w-0 space-y-3 text-[14.5px] leading-[1.7] text-st-text-muted">
            <p className="text-st-text">{BUNDLE_TERMS.monthlyUsers}</p>
            <p>{BUNDLE_TERMS.monthlyCovers}</p>
          </div>
        </Reveal>
        <PricesFinal />
        <GrantsLink />
      </Section>

      <WaysToBuy id="ways" />

      <Contact copy={PREVIEW_FORM} topic="preview" />
    </EnglishPage>
  );
}
