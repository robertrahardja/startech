import Contact from "../components/Contact";
import { ProductText } from "../components/suite/ProductText";
import {
  ArrowLink,
  Bullets,
  EnglishPage,
  ModulePills,
  PageActions,
  PageIntro,
  PriceList,
  PricesFinal,
  Reveal,
  Section,
  SectionHead,
  StatusNote,
} from "../components/suite/ui";
import { type Industry } from "../data/suite";
import { useSuite, useTr, useTranslated } from "../i18n/suiteText";

/**
 * /industries/<industry>: what StarTech Suite looks like for one kind of
 * organisation, the parts it switches on, their prices and grants.
 *
 * The charities page links to /charities, which explains the two charity
 * grants step by step with worked examples, rather than repeating it.
 */
export default function IndustryPage({ industry: original }: { industry: Industry }) {
  const industry = useTranslated(original);
  const { BUNDLE_TERMS, PREVIEW_FORM } = useSuite();
  const tr = useTr();

  return (
    <EnglishPage>
      <PageIntro eyebrow={industry.eyebrow} title={industry.headline} intro={industry.intro}>
        <PageActions secondary={{ href: "#offer", label: tr("Price and grant") }} />
        <StatusNote long />
      </PageIntro>

      <Section>
        <Reveal className="card rounded-2xl p-6 sm:p-10">
          <h2 className="font-display text-3xl leading-[1.2] tracking-[-0.02em] text-st-text">{tr("Sound familiar?")}</h2>
          <ul className="mt-6 grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
            {industry.problems.map((problem) => (
              <li key={problem} className="flex items-start gap-3 text-[15px] leading-[1.6] text-st-text-muted">
                <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-st-pink/80" />
                <span className="min-w-0"><ProductText>{problem}</ProductText></span>
              </li>
            ))}
          </ul>
        </Reveal>
      </Section>

      <Section id="offer">
        <SectionHead label={tr("What you switch on")} title={tr("The parts, the price and the grant")} sub={industry.offerSub ?? BUNDLE_TERMS.erp} />
        <div className="mt-10 space-y-12">
          {industry.offers.map((offer) => (
            <Reveal key={offer.title} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
              <div className="min-w-0">
                <h3 className="font-display text-2xl leading-[1.3] tracking-[-0.02em] text-st-text sm:text-3xl"><ProductText>{offer.title}</ProductText></h3>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-st-text-muted"><ProductText>{offer.body}</ProductText></p>
                <div className="mt-5">
                  <ModulePills slugs={offer.modules} />
                </div>
              </div>
              <div className="min-w-0">
                <PriceList lines={offer.prices} />
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 max-w-3xl">
          {/* The EDGE bundles run on as a monthly fee from month 13; the
              charity prices are set out over 3 years instead. */}
          {industry.bundle !== "none" && (
            <p className="text-[14px] leading-[1.7] text-st-text-muted">
              {industry.bundle === "tuition" && `${tr("Tuition centres:")} `}
              <ProductText>{`${BUNDLE_TERMS.includes} ${BUNDLE_TERMS.monthly} ${BUNDLE_TERMS.monthlyGrant}`}</ProductText>
            </p>
          )}
          {industry.notes.length > 0 && <Bullets items={industry.notes} className="mt-4" />}
          <PricesFinal />
          {industry.more && (
            <div className="mt-3">
              <ArrowLink href={industry.more.href}>{industry.more.label}</ArrowLink>
            </div>
          )}
          <div>
            <ArrowLink href="/grants">{tr("How the grants work")}</ArrowLink>
          </div>
        </div>
      </Section>

      <Section>
        <Reveal className="max-w-3xl">
          <h2 className="font-display text-3xl leading-[1.2] tracking-[-0.02em] text-st-text">{tr("Shaped to how you work")}</h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-st-text-muted">
            {tr("Customising is quoted per job, in the same quote. For example:")}
          </p>
          <Bullets items={industry.customise} className="mt-5" />
          <div className="mt-4">
            <ArrowLink href="/custom">{tr("Customising and custom builds")}</ArrowLink>
          </div>
        </Reveal>
      </Section>

      <Contact copy={PREVIEW_FORM} topic="preview" />
    </EnglishPage>
  );
}
