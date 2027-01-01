import type { ReactNode } from "react";
import { useInView } from "../../hooks/useInView";
import { EnglishStrings, useI18n } from "../../i18n";
import { LOCALE_META } from "../../i18n/locales";
import Link from "../solutions/Link";
import { getModule, type ModuleSlug } from "../../data/suite";
import { useSuite, useTr } from "../../i18n/suiteText";
import { ProductText } from "./ProductText";
import Opening from "./Opening";

export { GrantsLink, PriceList, PricesFinal } from "./PriceList";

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
  id,
  className = "",
  children,
  as: Tag = "div",
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  as?: "div" | "li" | "article";
}) {
  const [ref, isInView] = useInView({ threshold: 0.1 });
  return (
    <Tag
      id={id}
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

/** The way back, above a page's title. */
export function Breadcrumb({ href, parent, current }: { href: string; parent: ReactNode; current: ReactNode }) {
  const tr = useTr();
  return (
    <nav aria-label={tr("Breadcrumb")} className="opening-crumbs product-calm">
      <Link href={href}>{parent}</Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{current}</span>
    </nav>
  );
}

/** The opening of a page: label, heading, lead and buttons, beside the page's
 *  own live model (or `aside`, a picture of its own). */
export function PageIntro({
  breadcrumb,
  eyebrow,
  title,
  intro,
  children,
  ...picture
}: {
  breadcrumb?: ReactNode;
  eyebrow?: ReactNode;
  title: string;
  intro: string;
  children?: ReactNode;
} & Omit<Parameters<typeof Opening>[0], "children">) {
  return (
    <Opening {...picture}>
      {breadcrumb}
      {eyebrow && <SectionLabel>{typeof eyebrow === "string" ? <ProductText>{eyebrow}</ProductText> : eyebrow}</SectionLabel>}
      <h1>
        <ProductText>{title}</ProductText>
      </h1>
      <p className="opening-lead">
        <ProductText>{intro}</ProductText>
      </p>
      {children}
    </Opening>
  );
}

interface Action {
  href: string;
  label: ReactNode;
  /** Saves the file instead of opening it. */
  download?: boolean;
}

/** The two buttons of an opening. */
export function Actions({ primary, secondary }: { primary: Action; secondary?: Action }) {
  const button = ({ href, label, download }: Action, className: string) =>
    download || href.startsWith("#") ? (
      <a href={href} download={download || undefined} className={className}>
        {label}
      </a>
    ) : (
      <Link href={href} className={className}>
        {label}
      </Link>
    );
  return (
    <div className="opening-actions">
      {button(primary, "story-go hero-btn-primary")}
      {secondary && button(secondary, "story-go opening-second")}
    </div>
  );
}

/** The two buttons every Suite page opens with. */
export function PageActions({ secondary }: { secondary: Action }) {
  const tr = useTr();
  return <Actions primary={{ href: "#contact", label: tr("Book a preview") }} secondary={secondary} />;
}

/** What exists today, said on every page (suite-positioning.md). */
export function StatusNote({ long = false, className = "mt-6" }: { long?: boolean; className?: string }) {
  const { STATUS } = useSuite();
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
            className="module-pill inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-st-border px-4 text-[12.5px] text-st-text-muted"
          >
            {getModule(slug)!.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * One of the main pages (Suite, modules, industries, grants, custom, 3D).
 * They are translated through the language's dictionary (i18n/suiteText);
 * if that dictionary did not load, the page says it is in English, marks the
 * content as English for screen readers and search engines, and gives reused
 * components the English strings, so it never mixes languages.
 */
export function EnglishPage({ children }: { children: ReactNode }) {
  const { t, locale, suite } = useI18n();
  if (locale === "en" || suite) return <>{children}</>;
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
