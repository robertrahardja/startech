import Contact from "../components/Contact";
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
import { GRANTS, GRANTS_PAGE, GRANT_RULES, GRANT_STEPS, PREVIEW_FORM } from "../data/suite";

const EXTERNAL =
  "inline-flex min-h-[44px] items-center underline underline-offset-4 decoration-st-border hover:text-st-text hover:decoration-st-text";

/**
 * /grants: EDGE up to 50% for SMEs, and the two charity grants up to 80%,
 * each with worked examples, the steps and the rules. The client applies;
 * StarTech prepares the quotation. Never "pre-approved" as a claim, never
 * "grants stack" (suite-positioning.md).
 */
export default function GrantsPage() {
  return (
    <EnglishPage>
      <PageIntro eyebrow={GRANTS_PAGE.eyebrow} title={GRANTS_PAGE.headline} intro={GRANTS_PAGE.intro}>
        <PageActions secondary={{ href: "#which", label: "See which grant fits" }} />
      </PageIntro>

      <Section id="which">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {GRANTS.map((grant) => (
            <Reveal as="article" key={grant.id} className="card flex flex-col rounded-2xl p-6 sm:p-8">
              <div className="text-[11px] font-medium tracking-[0.16em] uppercase text-st-gold-light/80">{grant.who}</div>
              <div className="gradient-text mt-3 font-display text-5xl leading-none tracking-[-0.02em]">{grant.rate}</div>
              <h2 className="mt-4 font-display text-2xl leading-[1.25] tracking-[-0.02em] text-st-text">{grant.name}</h2>
              <p className="mt-3 text-[14px] leading-[1.65] text-st-text-muted">{grant.body}</p>
              <Bullets items={grant.points} className="mt-5 text-[13.5px]" />

              <div className="mt-6 flex-1 border-t border-st-border pt-4">
                <div className="text-[11px] font-medium tracking-[0.16em] uppercase text-st-text-muted/80">
                  {GRANTS_PAGE.examplesLabel}
                </div>
                <ul className="mt-3 space-y-3">
                  {grant.examples.map((example) => (
                    <li key={example.name} className="text-[13px] leading-[1.5]">
                      <div className="text-st-text-muted">{example.name}</div>
                      <div className="mt-0.5 text-st-text tabular-nums">
                        {example.price}
                        <span className="text-st-text-muted"> · {GRANTS_PAGE.netLabel.toLowerCase()}: </span>
                        <span className="font-display text-lg">{example.net}</span>
                      </div>
                    </li>
                  ))}
                </ul>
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
                <h3 className="text-[15px] font-medium text-st-text">{step.lead}</h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.6] text-st-text-muted">{step.detail}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </Section>

      <Section>
        <SectionHead label="Good to know" title={GRANTS_PAGE.rulesTitle} />
        <div className="mt-8 max-w-3xl">
          <Bullets items={GRANT_RULES} />
          <p className="mt-8 border-t border-st-border pt-5 text-[13.5px] leading-[1.7] text-st-text-muted">
            {GRANTS_PAGE.eis}
          </p>
        </div>
      </Section>

      <Contact copy={PREVIEW_FORM} topic="preview" />
    </EnglishPage>
  );
}
