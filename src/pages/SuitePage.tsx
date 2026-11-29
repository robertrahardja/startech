import Contact from "../components/Contact";
import Link from "../components/solutions/Link";
import { ModuleCards, WaysToBuy } from "../components/suite/sections";
import {
  ArrowLink,
  EnglishPage,
  ModulePills,
  PageActions,
  PageIntro,
  PricesFinal,
  Reveal,
  Section,
  SectionHead,
  StatusNote,
} from "../components/suite/ui";
import {
  BUNDLES,
  BUNDLE_TERMS,
  PREVIEW_FORM,
  PRICES,
  SUITE_PAGE,
  afterEdge,
  sgd,
} from "../data/suite";

/** /suite: every part, the bundles, and the monthly fee from month 13. */
export default function SuitePage() {
  return (
    <EnglishPage>
      <PageIntro eyebrow={SUITE_PAGE.eyebrow} title={SUITE_PAGE.headline} intro={SUITE_PAGE.intro}>
        <PageActions secondary={{ href: "/grants", label: "See what grants pay" }} />
        <StatusNote long />
      </PageIntro>

      <Section id="parts">
        <SectionHead label="The parts" title={SUITE_PAGE.partsTitle} />
        <ModuleCards />
      </Section>

      <Section id="bundles">
        <SectionHead label={SUITE_PAGE.bundlesEyebrow} title={SUITE_PAGE.bundlesTitle} sub={BUNDLE_TERMS.erp} />
        <ul className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-3">
          {BUNDLES.map((bundle) => (
            <Reveal as="li" key={bundle.name} className="card flex flex-col rounded-2xl p-6 sm:p-8">
              <span className="text-[11px] font-medium tracking-[0.16em] uppercase text-st-text-muted/80">
                {bundle.who}
              </span>
              <h3 className="mt-3 font-display text-2xl leading-[1.2] tracking-[-0.02em] text-st-text">{bundle.name}</h3>
              <div className="mt-4 flex-1">
                <ModulePills slugs={bundle.modules} />
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-st-border pt-4">
                <div className="min-w-0">
                  <dt className="text-[12px] leading-[1.4] text-st-text-muted">Setup and 12 months</dt>
                  <dd className="mt-1 text-[15px] text-st-text tabular-nums">{sgd(bundle.price)}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[12px] leading-[1.4] text-st-text-muted">After a 50% EDGE grant</dt>
                  <dd className="mt-1 font-display text-2xl text-st-text tabular-nums">{sgd(afterEdge(bundle.price))}</dd>
                </div>
              </dl>
              <div className="mt-2">
                <ArrowLink href={`/industries/${bundle.industry}`}>More for this industry</ArrowLink>
              </div>
            </Reveal>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-[14px] leading-[1.7] text-st-text-muted">{BUNDLE_TERMS.includes}</p>
        <p className="mt-3 max-w-3xl text-[14px] leading-[1.7] text-st-text-muted">
          {SUITE_PAGE.charitiesBundle}{" "}
          <Link href="/industries/charities" className="inline-flex min-h-[44px] items-center text-st-blue-light underline-offset-4 hover:underline">
            Prices for charities and agencies
          </Link>
        </p>
      </Section>

      <Section id="monthly">
        <Reveal className="card grid grid-cols-1 gap-8 rounded-2xl p-6 sm:p-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center">
          <div className="min-w-0">
            <div className="text-[11px] font-medium tracking-[0.16em] uppercase text-st-text-muted/80">From month 13</div>
            <div className="gradient-text mt-3 font-display text-5xl leading-none tracking-[-0.02em] sm:text-6xl">
              {sgd(PRICES.monthly)}
            </div>
            <div className="mt-2 text-[14px] text-st-text-muted">a month, for every bundle</div>
          </div>
          <div className="min-w-0 space-y-3 text-[14.5px] leading-[1.7] text-st-text-muted">
            <p className="text-st-text">{BUNDLE_TERMS.monthlyUsers}</p>
            <p>{BUNDLE_TERMS.monthlyCovers}</p>
            <p>{BUNDLE_TERMS.monthlyGrant}</p>
          </div>
        </Reveal>
        <PricesFinal />
      </Section>

      <WaysToBuy id="ways" />

      <Contact copy={PREVIEW_FORM} topic="preview" />
    </EnglishPage>
  );
}
