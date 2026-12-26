import { type PriceLine } from "../../data/suite";
import { useSuite, useTr } from "../../i18n/suiteText";
import { ProductText } from "./ProductText";

/**
 * A price list: who, what it covers, how it is priced, and the most a grant
 * pays. No dollar amounts on the website (data/suite.ts): every client gets
 * a quote.
 */
export function PriceList({ lines }: { lines: PriceLine[] }) {
  const tr = useTr();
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
              <p className="mt-1 text-[12.5px] leading-[1.6] text-st-gold-light/90">{tr("Grant:")} <ProductText>{line.grant}</ProductText></p>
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
  const { PRICES_FINAL } = useSuite();
  return <p className="mt-4 text-[13px] leading-[1.6] text-st-text-muted">{PRICES_FINAL}</p>;
}
