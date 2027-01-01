import { VideoSection } from "../components/suite/VideoSection";
import { GrantCheck } from "../components/suite/GrantCheck";
import Contact from "../components/Contact";
import { ProductText } from "../components/suite/ProductText";
import {
  Bullets,
  EnglishPage,
  PageActions,
  PageIntro,
  PricesFinal,
  Reveal,
  Section,
  SectionHead,
} from "../components/suite/ui";
import { useSuite, useTr } from "../i18n/suiteText";

const EXTERNAL =
  "inline-flex min-h-[44px] items-center underline underline-offset-4 decoration-st-border hover:text-st-text hover:decoration-st-text";

/**
 * /grants: the grants' own place (Robert, 28 Dec 2026: the product pages no
 * longer mention them, so they are true for visitors abroad too). The
 * one-minute check, then EDGE up to 50% for SMEs and the two charity grants
 * up to 80%, each with worked examples, the steps and the rules. The client
 * applies; StarTech prepares the quotation. Never "pre-approved" as a claim,
 * never "grants stack" (suite-positioning.md).
 */
export default function GrantsPage() {
  const { GRANTS, GRANTS_PAGE, GRANT_RULES, GRANT_STEPS, PREVIEW_FORM } = useSuite();
  const tr = useTr();
  return (
    <EnglishPage>
      <PageIntro model="grants" eyebrow={GRANTS_PAGE.eyebrow} title={GRANTS_PAGE.headline} intro={GRANTS_PAGE.intro}>
        <PageActions secondary={{ href: "#check", label: tr("See which grant fits") }} />
      </PageIntro>

      <GrantCheck />

      <VideoSection video="grants" />

      <Section id="which">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {GRANTS.map((grant) => (
            <Reveal as="article" key={grant.id} id={`grant-${grant.id}`} className="model-target card flex flex-col rounded-2xl p-6 sm:p-8">
              <div className="text-[11px] font-medium tracking-[0.16em] uppercase text-st-gold-light/80"><ProductText>{grant.who}</ProductText></div>
              <div className="gradient-text mt-3 font-display text-5xl leading-none tracking-[-0.02em]">{grant.rate}</div>
              <h2 className="mt-4 font-display text-2xl leading-[1.25] tracking-[-0.02em] text-st-text"><ProductText>{grant.name}</ProductText></h2>
              <p className="mt-3 text-[14px] leading-[1.65] text-st-text-muted"><ProductText>{grant.body}</ProductText></p>
              <Bullets items={grant.points} className="mt-5 text-[13.5px]" />

              <div className="mt-6 flex-1 border-t border-st-border pt-4">
                <div className="text-[11px] font-medium tracking-[0.16em] uppercase text-st-text-muted/80">
                  {GRANTS_PAGE.examplesLabel}
                </div>
                <Bullets items={grant.examples} className="mt-3 text-[13.5px]" />
              </div>

              <p className="mt-5 text-[13px] text-st-text-muted">
                <a href={grant.source.href} target="_blank" rel="noopener noreferrer" className={EXTERNAL}>
                  {grant.source.label} ↗
                </a>
              </p>
            </Reveal>
          ))}
        </div>
        <PricesFinal />
      </Section>

      <Section>
        <Reveal className="card rounded-2xl p-6 sm:p-10">
          <h2 className="max-w-3xl font-display text-3xl leading-[1.2] tracking-[-0.02em] text-st-text sm:text-4xl">
            {GRANTS_PAGE.stepsTitle}
          </h2>
          <ol className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {GRANT_STEPS.map((step, i) => (
              <li key={step.lead} className="min-w-0">
                <div className="mb-2 text-[11px] font-medium tracking-[0.2em] text-st-text-muted/70">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="text-[15px] font-medium text-st-text"><ProductText>{step.lead}</ProductText></h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.6] text-st-text-muted"><ProductText>{step.detail}</ProductText></p>
              </li>
            ))}
          </ol>
        </Reveal>
      </Section>

      <Section>
        <SectionHead label={tr("Good to know")} title={GRANTS_PAGE.rulesTitle} />
        <div className="mt-8 max-w-3xl">
          <Bullets items={GRANT_RULES} />
          <p className="mt-8 border-t border-st-border pt-5 text-[13.5px] leading-[1.7] text-st-text-muted">
            <ProductText>{GRANTS_PAGE.eis}</ProductText>
          </p>
        </div>
      </Section>

      <Contact copy={PREVIEW_FORM} topic="preview" />
    </EnglishPage>
  );
}
