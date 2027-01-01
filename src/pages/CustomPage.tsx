import Contact from "../components/Contact";
import { ProductText } from "../components/suite/ProductText";
import Link from "../components/solutions/Link";
import { HowItWorks, ModuleIcon, WaysToBuy } from "../components/suite/sections";
import {
  ArrowLink,
  Bullets,
  EnglishPage,
  GrantsLink,
  PageActions,
  PageIntro,
  PricesFinal,
  Reveal,
  Section,
  SectionHead,
} from "../components/suite/ui";
import { useSuite, useTr } from "../i18n/suiteText";

/**
 * /custom: customising StarTech Suite, and custom builds when nothing fits.
 * Both are quoted per job or per project: there is no published day rate
 * (suite-positioning.md, decision 3), so the page never shows one.
 */
export default function CustomPage() {
  const { CUSTOM, CUSTOM_FORM, getModule } = useSuite();
  const tr = useTr();
  const blocks = [CUSTOM.customised, CUSTOM.build];

  return (
    <EnglishPage>
      <PageIntro model="custom" eyebrow={CUSTOM.eyebrow} title={CUSTOM.headline} intro={CUSTOM.intro}>
        <PageActions secondary={{ href: "/suite", label: tr("See the ready parts") }} />
      </PageIntro>

      <Section>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {blocks.map((block, i) => (
            <Reveal as="article" key={block.title} id={i ? "build" : "customised"} className="model-target card flex flex-col rounded-2xl p-6 sm:p-10">
              <h2 className="font-display text-4xl leading-tight tracking-[-0.02em] text-st-text"><ProductText>{block.title}</ProductText></h2>
              <p className="mt-3 text-[15px] leading-[1.7] text-st-text-muted"><ProductText>{block.body}</ProductText></p>
              <Bullets items={block.points} className="mt-6 flex-1" />
              <p className="mt-8 border-t border-st-border pt-4 text-[14px] leading-[1.6] text-st-gold-light/90">
                <ProductText>{block.price}</ProductText>
              </p>
            </Reveal>
          ))}
        </div>
        <PricesFinal />
        <GrantsLink />
      </Section>

      <Section>
        <SectionHead label={tr("Examples")} title={tr("What customising looks like in each part")} />
        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CUSTOM.examples.map((example) => {
            const m = getModule(example.module)!;
            return (
              <Reveal as="li" key={example.module} className="min-w-0">
                <div className="card stretched-card group flex h-full flex-col rounded-xl p-5 sm:p-6">
                  <h3 className="flex items-center gap-3 text-st-text">
                    <ModuleIcon slug={m.slug} className="h-4 w-4 shrink-0 text-st-text-muted" />
                    <Link href={`/suite/${m.slug}`} className="stretched-link font-display text-xl">
                      {m.name}
                    </Link>
                  </h3>
                  <p className="mt-3 text-[13.5px] leading-[1.6] text-st-text-muted">
                    <ProductText>{example.line}</ProductText>
                  </p>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </Section>

      <WaysToBuy showMore={false} />
      <HowItWorks />

      <Section>
        <Reveal className="max-w-3xl border-t border-st-border pt-8">
          <p className="text-[15px] leading-[1.7] text-st-text-muted"><ProductText>{CUSTOM.proof}</ProductText></p>
          <div className="mt-3">
            <ArrowLink href="/#work">{tr("See the work")}</ArrowLink>
          </div>
          <div className="mt-2">
            <ArrowLink href="/3d">{tr("3D drawings, models and explainers")}</ArrowLink>
          </div>
          <div className="mt-2">
            <ArrowLink href="/animation">{tr("Animation and films: product, explainer and event films")}</ArrowLink>
          </div>
          <div className="mt-2">
            <ArrowLink href="/renovation">{tr("New: 3D drawings and quotes for renovation firms")}</ArrowLink>
          </div>
        </Reveal>
      </Section>

      <Contact copy={CUSTOM_FORM} topic="custom" />
    </EnglishPage>
  );
}
