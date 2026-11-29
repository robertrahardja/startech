import type { ReactNode } from "react";
import { useInView } from "../../hooks/useInView";
import { EnglishStrings, useI18n } from "../../i18n";
import { LOCALE_META } from "../../i18n/locales";
import Link from "../solutions/Link";
import { getModule, PRICES_FINAL, STATUS, type ModuleSlug, type PriceLine } from "../../data/suite";
import { ProductText } from "./ProductText";

/**
 * Building blocks of the StarTech Suite pages (the homepage, /suite, the
 * module, industry, grants and custom pages). Same visual language as
 * /charities: hairline label, display headings, cards on the black ground.
 */

/** The small ruled label above a heading. */
function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="brand-rule h-px w-10 shrink-0" />
      <span className="product-calm text-[11px] font-medium tracking-[0.2em] uppercase text-st-text-muted sm:text-[10px] sm:tracking-[0.22em]">
        {children}
      </span>
    </div>
  );
}

/** Fades its children in once they scroll into view. */
export function Reveal({
  className = "",
  children,
  as: Tag = "div",
}: {
  className?: string;
  children: ReactNode;
  as?: "div" | "li" | "article";
}) {
  const [ref, isInView] = useInView({ threshold: 0.1 });
  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement & HTMLLIElement>}
      className={`${className} ${isInView ? "reveal visible" : "reveal"}`}
    >
      {children}
    </Tag>
  );
}

/** A section with the page's container and vertical rhythm. */
export function Section({
  id,
  className = "",
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`relative py-14 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-7xl px-6 sm:px-8">{children}</div>
    </section>
  );
}

/** A section heading: label, title and an optional lead paragraph. */
export function SectionHead({
  label,
  title,
  sub,
  className = "",
}: {
  label: string;
  title: string;
  sub?: string;
  className?: string;
}) {
  return (
    <Reveal className={`max-w-3xl ${className}`}>
      <SectionLabel>
        <ProductText>{label}</ProductText>
      </SectionLabel>
      <h2 className="font-display text-3xl leading-[1.15] tracking-[-0.03em] text-st-text sm:text-4xl md:text-5xl">
        <ProductText>{title}</ProductText>
      </h2>
      {sub && (
        <p className="mt-5 text-[15px] leading-[1.7] text-st-text-muted sm:text-[16px]">
          <ProductText>{sub}</ProductText>
        </p>
      )}
    </Reveal>
  );
}

const BUTTON_BASE =
  "inline-flex min-h-[46px] items-center justify-center rounded-xl px-6 py-3 text-center text-[14px] font-medium tracking-wide transition-colors duration-300 sm:text-[13px]";

/** The page's main action, or a quieter second one. Internal paths keep the locale. */
function ButtonLink({
  href,
  children,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  const className = primary
    ? `hero-btn-primary relative overflow-hidden text-white ${BUTTON_BASE}`
    : `border border-st-border text-st-text-muted hover:border-st-border-hover hover:text-st-text ${BUTTON_BASE}`;
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className}>
        <span className="relative z-10">{children}</span>
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      <span className="relative z-10">{children}</span>
    </Link>
  );
}

/** A text link with an arrow, for "see more" lines. */
export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-[44px] items-center gap-2 text-[14px] text-st-blue-light underline-offset-4 hover:underline"
    >
      <span>{children}</span>
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
        →
      </span>
    </Link>
  );
}

/** The opening of a Suite page: label, heading, lead, actions. */
export function PageIntro({
  breadcrumb,
  eyebrow,
  title,
  intro,
  children,
}: {
  breadcrumb?: ReactNode;
  eyebrow: ReactNode;
  title: string;
  intro: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pt-32 pb-12 sm:pt-40 sm:pb-16">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="glow-breathe absolute -top-40 -left-20 h-[520px] w-[760px] rounded-full bg-st-blue/[0.11] blur-[150px]" />
      </div>
      <div className="relative mx-auto max-w-7xl px-6 sm:px-8">
        <Reveal className="max-w-3xl">
          {breadcrumb}
          <SectionLabel>{typeof eyebrow === "string" ? <ProductText>{eyebrow}</ProductText> : eyebrow}</SectionLabel>
          <h1
            className="font-display text-[2.5rem] leading-[1.26] tracking-[-0.03em] text-st-text sm:text-5xl sm:leading-[1.08] md:text-6xl"
            style={{ textWrap: "balance" }}
          >
            <ProductText>{title}</ProductText>
          </h1>
          <p className="mt-6 max-w-2xl text-[16px] leading-[1.7] text-st-text-muted sm:text-[17px]">
            <ProductText>{intro}</ProductText>
          </p>
          {children}
        </Reveal>
      </div>
    </section>
  );
}

/** The two buttons every Suite page opens with. */
export function PageActions({ secondary }: { secondary: { href: string; label: string } }) {
  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      <ButtonLink href="#contact" primary>
        Book a preview
      </ButtonLink>
      <ButtonLink href={secondary.href}>{secondary.label}</ButtonLink>
    </div>
  );
}

/** What exists today, said on every page (suite-positioning.md). */
export function StatusNote({ long = false, className = "mt-6" }: { long?: boolean; className?: string }) {
  return (
    <p className={`flex items-start gap-3 text-[13px] leading-[1.6] text-st-text-muted ${className}`}>
      <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-st-gold-light" />
      <span>{long ? STATUS.long : STATUS.short}</span>
    </p>
  );
}

/** A bulleted list in the site's style. */
export function Bullets({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`space-y-3 text-[14.5px] leading-[1.65] text-st-text-muted ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <span aria-hidden="true" className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-st-gold-light/70" />
          <span className="min-w-0">
            <ProductText>{item}</ProductText>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Links to Suite parts, as small pills. */
export function ModulePills({ slugs }: { slugs: ModuleSlug[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {slugs.map((slug) => (
        <li key={slug}>
          <Link
            href={`/suite/${slug}`}
            className="inline-flex min-h-[44px] items-center rounded-full border border-st-border px-4 text-[12.5px] text-st-text-muted transition-colors duration-300 hover:border-st-border-hover hover:text-st-text"
          >
            {getModule(slug)!.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * A price list: who, what it covers, how it is priced, and the most a grant
 * pays. No dollar amounts on the website (data/suite.ts): every client gets
 * a quote.
 */
export function PriceList({ lines }: { lines: PriceLine[] }) {
  return (
    <ul className="divide-y divide-st-border border-y border-st-border">
      {lines.map((line) => (
        <li
          key={`${line.who}-${line.price}`}
          className="grid grid-cols-1 gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] sm:gap-8"
        >
          <div className="min-w-0">
            <div className="text-[15px] font-medium leading-[1.4] text-st-text">
              <ProductText>{line.who}</ProductText>
            </div>
            {line.scope && (
              <p className="mt-1 text-[13px] leading-[1.6] text-st-text-muted">
                <ProductText>{line.scope}</ProductText>
              </p>
            )}
            {line.grant && (
              <p className="mt-1 text-[12.5px] leading-[1.6] text-st-gold-light/90">Grant: <ProductText>{line.grant}</ProductText></p>
            )}
          </div>
          <div className="min-w-0 sm:text-right">
            <div className="text-[15px] leading-[1.4] text-st-text">{line.price}</div>
            {line.share && (
              <p className="mt-2 text-[12.5px] leading-[1.4] text-st-text-muted">
                <span className="gradient-text font-display text-2xl">{line.share}</span>
                <span className="block sm:inline"> paid by the grant</span>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** StarTech is not GST-registered: say so under every price list. */
export function PricesFinal() {
  return <p className="mt-4 text-[13px] leading-[1.6] text-st-text-muted">{PRICES_FINAL}</p>;
}

/**
 * A page written in English only so far. In the other locales it says so in
 * the visitor's language, marks the content as English for screen readers
 * and search engines, and gives reused components the English strings, so
 * the page never mixes languages inside its content.
 */
export function EnglishPage({ children }: { children: ReactNode }) {
  const { t, locale } = useI18n();
  if (locale === "en") return <>{children}</>;
  return (
    <>
      {/* Below the fixed header, in the page's flow. The content after it
          moves up by the header's clearance (pt-24 / sm:pt-28), so its own
          top padding, which also clears the header, does not double. */}
      <p
        lang={LOCALE_META[locale].htmlLang}
        data-english-only=""
        className="relative z-20 mx-auto mb-6 max-w-7xl px-6 pt-24 text-[13px] leading-[1.6] text-st-text-muted sm:px-8 sm:pt-28"
      >
        {t.englishOnly.note}
      </p>
      <div lang="en" className="-mt-24 sm:-mt-28">
        <EnglishStrings>{children}</EnglishStrings>
      </div>
    </>
  );
}
