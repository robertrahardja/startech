// Product names as links (Robert, 29 Nov 2026: "whenever one mentions
// startech suite, even in titles, I sohuld be able to click on it to go where
// it explains it more. Also for all products").
//
// Two kinds of mention become links:
// - full names, always: "StarTech Suite" goes to /suite, "StarTech Fleet" to
//   /suite/fleet, and so on for every part;
// - bare names, only where the copy marks them as the product: "{Fleet}",
//   "{Care}, {Bookings} and {Assist}", "the {Suite}". A bare "Bookings" or
//   "Reports" is also an ordinary word ("Reports for management...", "care
//   plans"), so it is never guessed from the text alone.
//
// Pure, so the Worker-free tests and the page meta can use it too.

const PARTS = ["Assist", "Care", "Bookings", "Dispatch", "Fleet", "Rosters", "Reports", "Sites"] as const;
const NAMES = `${PARTS.join("|")}`;

/** A full name anywhere, or a marked bare name. */
const MENTION = new RegExp(`\\{(Suite|${NAMES})\\}|StarTech (Suite|${NAMES})\\b`, "g");

interface ProductMention {
  /** The words shown: "StarTech Suite", "Fleet". */
  text: string;
  /** The page that explains it. */
  href: string;
}

const hrefOf = (name: string) => (name === "Suite" ? "/suite" : `/suite/${name.toLowerCase()}`);

/** Splits copy into plain text and product mentions, in order. */
export function productSegments(text: string): (string | ProductMention)[] {
  const out: (string | ProductMention)[] = [];
  let last = 0;
  for (const m of text.matchAll(MENTION)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const name = m[1] ?? m[2];
    out.push({ text: m[1] ? name : m[0], href: hrefOf(name) });
    last = start + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * Where a mention goes on its own page (Robert, 29 Nov 2026: every mention
 * clickable): /suite's own name goes to the eight parts, a part's own name
 * to the section that explains it. Both ids are on those pages.
 */
export function selfTarget(href: string): string {
  return href === "/suite" ? "/suite#parts" : `${href}#overview`;
}

/** The copy as plain text, without the marks: for titles, meta and attributes. */
export function plainProductText(text: string): string {
  return text.replace(new RegExp(`\\{(Suite|${NAMES})\\}`, "g"), "$1");
}
