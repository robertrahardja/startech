import { createContext, Fragment, useContext, type ReactNode } from "react";
import { productSegments } from "../../lib/productLinks";
import Link from "../solutions/Link";

/**
 * Copy with every product mention linked to the page that explains it (see
 * lib/productLinks). Two exceptions keep the page valid and calm: no link
 * inside another link or a button (NoProductLinks), and no link from a page
 * to itself (ProductLinkScope names the current page).
 */

interface Scope {
  /** The current page's route without a locale prefix, e.g. "/suite/fleet". */
  current: string | null;
  /** Inside an anchor or a button: show the names as text. */
  inside: boolean;
}

const ProductLinkContext = createContext<Scope>({ current: null, inside: false });

/** Names the page being shown, so it never links to itself. */
export function ProductLinkScope({ current, children }: { current: string; children: ReactNode }) {
  return <ProductLinkContext.Provider value={{ current, inside: false }}>{children}</ProductLinkContext.Provider>;
}

/** For the contents of a card that is itself a link, or a button. */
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
        ) : inside || part.href === current ? (
          <Fragment key={i}>{part.text}</Fragment>
        ) : (
          <Link key={i} href={part.href} className="product-link">
            {part.text}
          </Link>
        ),
      )}
    </>
  );
}
