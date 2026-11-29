import { createContext, Fragment, useContext, type ReactNode } from "react";
import { productSegments, selfTarget } from "../../lib/productLinks";
import Link from "../solutions/Link";

/**
 * Copy with every product mention linked to the page that explains it (see
 * lib/productLinks). On its own page a mention links to the section that
 * explains it (ProductLinkScope names the current page). The one exception:
 * no link inside a button (NoProductLinks), which only the FAQ questions use;
 * cards that link as a whole use a stretched link instead, so the names in
 * them stay links.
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

export function ProductText({ children }: { children: string }) {
  const { current, inside } = useContext(ProductLinkContext);
  return (
    <>
      {productSegments(children).map((part, i) =>
        typeof part === "string" ? (
          <Fragment key={i}>{part}</Fragment>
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
