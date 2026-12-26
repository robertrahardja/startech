import { createContext, Fragment, useContext, type ReactNode } from "react";
import { useReadingZone } from "../../hooks/useReadingZone";
import { productSegments, selfTarget } from "../../lib/productLinks";
import Link from "../solutions/Link";

/**
 * Copy with every product mention linked to the page that explains it (see
 * lib/productLinks). On its own page a mention links to the section that
 * explains it (ProductLinkScope names the current page). The one exception:
 * no link inside a button (NoProductLinks), which only the FAQ questions use;
 * cards that link as a whole use a stretched link instead, so the names in
 * them stay links.
 *
 * `mark` names the phrase that carries the text's meaning (data/keyPhrases):
 * it is wrapped in <mark className="key">, which the stylesheet sets in full
 * ink on a faint highlighter band; a light passes across it once when it reaches
 * the reading zone (class "lit"). Only the first occurrence, and only if the
 * phrase is there word for word.
 */

interface Scope {
  /** The current page's route without a locale prefix, e.g. "/suite/fleet". */
  current: string | null;
  /** Inside a button: show the names as text. */
  inside: boolean;
}

const ProductLinkContext = createContext<Scope>({ current: null, inside: false });

/** Names the page being shown, so it never links to itself. */
export function ProductLinkScope({ current, children }: { current: string; children: ReactNode }) {
  return <ProductLinkContext.Provider value={{ current, inside: false }}>{children}</ProductLinkContext.Provider>;
}

/** For the contents of a button. */
export function NoProductLinks({ children }: { children: ReactNode }) {
  const { current } = useContext(ProductLinkContext);
  return <ProductLinkContext.Provider value={{ current, inside: true }}>{children}</ProductLinkContext.Provider>;
}

function KeyMark({ children }: { children: string }) {
  const [ref, lit] = useReadingZone<HTMLElement>();
  return (
    <mark ref={ref} className={lit ? "key lit" : "key"}>
      {children}
    </mark>
  );
}

/** Plain copy, with the key phrase (if any, first occurrence) marked. */
function marked(text: string, mark: string | undefined, used: { done: boolean }): ReactNode {
  if (!mark || used.done) return text;
  const at = text.indexOf(mark);
  if (at < 0) return text;
  used.done = true;
  return (
    <>
      {text.slice(0, at)}
      <KeyMark>{mark}</KeyMark>
      {text.slice(at + mark.length)}
    </>
  );
}

export function ProductText({ children, mark }: { children: string; mark?: string }) {
  const { current, inside } = useContext(ProductLinkContext);
  const used = { done: false };
  return (
    <>
      {productSegments(children).map((part, i) =>
        typeof part === "string" ? (
          <Fragment key={i}>{marked(part, mark, used)}</Fragment>
        ) : inside ? (
          <Fragment key={i}>{part.text}</Fragment>
        ) : (
          <Link key={i} href={part.href === current ? selfTarget(part.href) : part.href} className="product-link">
            {part.text}
          </Link>
        ),
      )}
    </>
  );
}
