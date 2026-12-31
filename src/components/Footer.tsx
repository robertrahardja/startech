import Link from "./solutions/Link";
import { useI18n } from "../i18n";
import { useSuite, useTr } from "../i18n/suiteText";
import { SOCIAL_PROFILES } from "../lib/site";
import BusinessCard from "./home/BusinessCard";
import UpdatesSignup from "./UpdatesSignup";

// The icon for each of StarTech's accounts in SOCIAL_PROFILES (lib/site).
const ICON_PATHS: Record<(typeof SOCIAL_PROFILES)[number]["name"], string> = {
  Facebook:
    "M14 7h3V3h-3c-2.8 0-5 2.2-5 5v2H7v4h2v8h4v-8h3l1-4h-4V8c0-.6.4-1 1-1z",
  Instagram:
    "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm4.8-8.9a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2zM12 3c-2.4 0-2.7 0-3.7.1-3.2.1-5 1.9-5.2 5.2C3 9.3 3 9.6 3 12s0 2.7.1 3.7c.1 3.2 1.9 5 5.2 5.2 1 .1 1.3.1 3.7.1s2.7 0 3.7-.1c3.2-.1 5-1.9 5.2-5.2.1-1 .1-1.3.1-3.7s0-2.7-.1-3.7c-.1-3.2-1.9-5-5.2-5.2C14.7 3 14.4 3 12 3zm0 1.6c2.4 0 2.6 0 3.6.1 2.4.1 3.5 1.2 3.6 3.6.1 1 .1 1.2.1 3.6s0 2.6-.1 3.6c-.1 2.4-1.2 3.5-3.6 3.6-1 .1-1.2.1-3.6.1s-2.6 0-3.6-.1c-2.4-.1-3.5-1.2-3.6-3.6-.1-1-.1-1.2-.1-3.6s0-2.6.1-3.6c.1-2.4 1.2-3.5 3.6-3.6 1-.1 1.2-.1 3.6-.1z",
  YouTube:
    "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z",
  LinkedIn:
    "M6.9 8.8H3.6V20h3.3V8.8zM5.3 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM20.4 13.6c0-3-.6-5.1-4.1-5.1-1.7 0-2.8.9-3.3 1.8h-.1V8.8H9.8V20h3.3v-5.5c0-1.5.3-2.9 2.1-2.9 1.8 0 1.8 1.7 1.8 3V20h3.3l.1-6.4z",
};

/** The rest of the footer's links, after the pages of what StarTech makes
 *  (MAKES in data/suite.ts). */
const FOOTER_LINKS = [
  { id: "industries", href: "/#industries" },
  { id: "grants", href: "/grants" },
  { id: "work", href: "/#work" },
  { id: "solutions", href: "/solutions" },
  { id: "contact", href: "/#contact" },
] as const;

/** Black in both themes, like the business card in it, which can be turned.
 *  `signup`: false on /updates, which shows the same form itself. */
export default function Footer({ signup = true }: { signup?: boolean }) {
  const { t } = useI18n();
  const { MAKES } = useSuite();
  const tr = useTr();
  const year = new Date().getFullYear();

  return (
    <footer className="over-black border-t border-st-border bg-st-bg">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
        {signup && (
          <section aria-labelledby="footer-updates" className="mb-10 border-b border-st-border pb-10 sm:mb-12 sm:pb-12">
            <div className="grid gap-x-16 gap-y-6 md:grid-cols-2">
              <div>
                <h2 id="footer-updates" className="text-2xl tracking-[-0.02em] text-st-text sm:text-3xl">
                  {t.updates.title}
                </h2>
                <p className="mt-3 text-[15px] leading-[1.6] text-st-text-muted">{t.updates.footerLead}</p>
                <Link
                  href="/updates"
                  className="mt-1 inline-flex min-h-[44px] items-center text-[14px] text-st-blue-light underline-offset-4 hover:underline"
                >
                  {t.updates.more}
                </Link>
              </div>
              <UpdatesSignup />
            </div>
          </section>
        )}

        <div className="site-foot-card">
          <BusinessCard />
          <div>
            <p className="site-foot-line">{t.brand.tagline}</p>
            <p className="mt-6 text-[17px] text-st-text-muted">
              <a href="tel:+6590693236" className="inline-flex min-h-[44px] items-center transition-colors duration-300 hover:text-st-text">
                +65 9069 3236
              </a>
              <br />
              <a
                href="mailto:info@startech-innovation.com"
                className="inline-flex min-h-[44px] items-center transition-colors duration-300 hover:text-st-text"
              >
                info@startech-innovation.com
              </a>
            </p>
            <ul className="-ml-3 mt-2 flex gap-1">
              {SOCIAL_PROFILES.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`StarTech Innovation on ${s.name}`}
                    title={s.name}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-300 hover:text-st-text"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px] fill-current">
                      <path d={ICON_PATHS[s.name]} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
            <a href="/assets/robert-rahardja-startech.vcf" download className="story-go opening-second mt-6">
              {tr("Save contact")}
            </a>
          </div>
        </div>

        <ul className="flex flex-wrap gap-x-7 border-t border-st-border pt-6 text-[14px] text-st-text-muted">
          {[...MAKES.flatMap((make) => [...make.pages]), ...FOOTER_LINKS].map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-[44px] min-w-[44px] items-center transition-colors duration-300 hover:text-st-text"
              >
                {t.nav[link.id === "all3d" ? "3d" : link.id]}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-[13px] text-st-text-muted">
          &copy; {year} {t.footer.rights} · UEN 202110461R
        </p>
      </div>
    </footer>
  );
}
