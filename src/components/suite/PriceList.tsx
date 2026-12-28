import { type PriceLine } from "../../data/suite";
import { useSuite, useTr } from "../../i18n/suiteText";
import Link from "../solutions/Link";
import { ProductText } from "./ProductText";

/**
 * A price list: who, what it covers and how it is priced. No dollar amounts
 * on the website (data/suite.ts): every client gets a quote. No grants
 * either: they have their own place, /grants (Robert, 28 Dec 2026).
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
          </div>
          <div className="min-w-0 sm:text-right">
            <div className="text-[15px] leading-[1.4] text-st-text">{line.price}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** StarTech is not GST-registered: say so under every price list. */
export function PricesFinal() {
  const { PRICES_FINAL } = useSuite();
  return <p className="mt-4 text-[13px] leading-[1.6] text-st-text-muted">{PRICES_FINAL}</p>;
}

/**
 * The one quiet link to the grants' own page, under a page's prices: a
 * link, not a sales line (Robert, 28 Dec 2026). The charities page points to
 * /charities instead.
 */
export function GrantsLink({ href = "/grants", label }: { href?: string; label?: string }) {
  const tr = useTr();
  return (
    <p className="text-[13px] leading-[1.6]">
      <Link
        href={href}
        className="inline-flex min-h-[44px] items-center text-st-text-muted underline decoration-st-border underline-offset-4 hover:text-st-text hover:decoration-st-text"
      >
        {label ?? tr("Grants in Singapore")}
      </Link>
    </p>
  );
}
