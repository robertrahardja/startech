import Contact from "../components/Contact";
import { Demo3D, DemoTips } from "../components/suite/Demo3D";
import { ProductText } from "../components/suite/ProductText";
import Link from "../components/solutions/Link";
import { ModuleIcon } from "../components/suite/sections";
import { VideoSection } from "../components/suite/VideoSection";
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
import { type SuiteModule } from "../data/suite";
import { useSuite, useTr, useTranslated } from "../i18n/suiteText";

/** Parts sold in a bundle, whose price runs on as a monthly fee from month 13. */
const IN_BUNDLES = new Set(["bookings", "dispatch", "fleet", "reports"]);

/** Parts whose page carries the live tracking demo (public/demos/tracking/). */
const WITH_TRACKING_DEMO = new Set(["dispatch", "fleet"]);

/**
 * /suite/<part>: who it is for, the problem it solves, what version 1
 * includes, what can be customised, and its price and grant.
 */
export default function ModulePage({ module }: { module: SuiteModule }) {
  const m = useTranslated(module);
  const { BUNDLE_TERMS, PREVIEW_FORM } = useSuite();
  const tr = useTr();
  return (
    <EnglishPage>
      <PageIntro
          breadcrumb={
            <nav aria-label={tr("Breadcrumb")} className="product-calm -mt-3 mb-4 text-[13px] text-st-text-muted">
              <Link
                href="/suite"
                className="inline-flex min-h-[44px] items-center text-st-text-muted underline-offset-4 hover:text-st-text hover:underline"
              >
                StarTech Suite
              </Link>
              <span aria-hidden="true" className="mx-2 text-st-text-muted/60">
                /
              </span>
              <span aria-current="page">
                <ProductText>{`{${m.name}}`}</ProductText>
              </span>
            </nav>
          }
          eyebrow={
            <span className="inline-flex items-center gap-2">
              <ModuleIcon slug={m.slug} className="h-4 w-4" />
              <ProductText>{`StarTech ${m.name} · ${m.category}${m.addOn ? ` · ${tr("Add-on")}` : ""}`}</ProductText>
            </span>
          }
          title={m.headline}
          intro={m.plain}
        >
          <PageActions secondary={{ href: "#price", label: tr("Price and grant") }} />
          <StatusNote long />
        </PageIntro>

      <Section id="overview">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-14">
          <Reveal className="min-w-0">
            <h2 className="font-display text-3xl leading-[1.2] tracking-[-0.02em] text-st-text">{tr("Who it is for")}</h2>
            <Bullets items={m.forWho} className="mt-6" />
          </Reveal>
          <Reveal className="min-w-0">
            <h2 className="font-display text-3xl leading-[1.2] tracking-[-0.02em] text-st-text">{tr("The problem it solves")}</h2>
            <p className="mt-6 text-[16px] leading-[1.7] text-st-text-muted"><ProductText>{m.problem}</ProductText></p>
          </Reveal>
        </div>
      </Section>

      <VideoSection video={m.slug} />

      {WITH_TRACKING_DEMO.has(m.slug) && <TrackingDemo board={m.slug === "fleet"} />}

      <Section>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-14">
          <Reveal className="card min-w-0 rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-3xl leading-[1.2] tracking-[-0.02em] text-st-text">{tr("What version 1 includes")}</h2>
            <ol className="mt-6 space-y-4">
              {m.version1.map((item, i) => (
                <li key={item} className="flex items-start gap-4">
                  <span className="gradient-text w-6 shrink-0 font-display text-lg leading-[1.5]">{i + 1}</span>
                  <span className="min-w-0 text-[14.5px] leading-[1.7] text-st-text-muted"><ProductText>{item}</ProductText></span>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="min-w-0">
            <h2 className="font-display text-3xl leading-[1.2] tracking-[-0.02em] text-st-text">{tr("What can be customised")}</h2>
            <Bullets items={m.customise} className="mt-6" />
            <p className="mt-5 text-[13.5px] leading-[1.6] text-st-text-muted">
              {tr("Customising is quoted per job, in the same quote.")}
            </p>
            <div className="mt-2">
              <ArrowLink href="/custom">{tr("Customising and custom builds")}</ArrowLink>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section id="price">
        <SectionHead label={tr("Price and grant")} title={tr("How StarTech %name% is priced").replace("%name%", m.name)} />
        <div className="mt-8 max-w-4xl">
          <PriceList lines={m.prices} />
          {m.priceNotes.length > 0 && <Bullets items={m.priceNotes} className="mt-6" />}
          {IN_BUNDLES.has(m.slug) && (
            <p className="mt-6 text-[14px] leading-[1.7] text-st-text-muted">
              <ProductText>{`${BUNDLE_TERMS.includes} ${BUNDLE_TERMS.monthly}`}</ProductText>
            </p>
          )}
          <PricesFinal />
          <div className="mt-2">
            <ArrowLink href="/grants">{tr("How the grants work")}</ArrowLink>
          </div>
        </div>
      </Section>

      <Section>
        <Reveal>
          <h2 className="font-display text-2xl leading-[1.2] tracking-[-0.02em] text-st-text">{tr("Works well with")}</h2>
          <div className="mt-5">
            <ModulePills slugs={m.related} />
          </div>
        </Reveal>
      </Section>

      <Contact copy={PREVIEW_FORM} topic="preview" />
    </EnglishPage>
  );
}

/** The customer's tracking link and the dispatch board, on sample data.
 *  Fleet opens on the board (all the vans); Dispatch on the customer's link. */
function TrackingDemo({ board }: { board: boolean }) {
  const { TRACKING_DEMO } = useSuite();
  const tr = useTr();
  return (
    <Section id="demo">
      <SectionHead label={tr("Live demo")} title={TRACKING_DEMO.title} sub={TRACKING_DEMO.sub} />
      <Reveal className="mt-10">
        <Demo3D
          src={`/demos/tracking/index.html${board ? "#dispatch" : ""}`}
          poster="/demos/tracking/poster.webp"
          posterLight="/demos/tracking/poster-light.webp"
          title={tr("Interactive demo: customer tracking link and dispatch board")}
          cta={tr("Open the tracking demo")}
          sub={tr("Works on phones · sample data")}
        />
      </Reveal>
      <DemoTips items={TRACKING_DEMO.tips} />
    </Section>
  );
}
