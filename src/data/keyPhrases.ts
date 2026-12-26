import type { ModuleSlug } from "./suite";

/**
 * The words that carry each card's meaning: the one phrase a reader should
 * take away, set in full ink on a faint highlighter band, with a light passing
 * across it once (src/index.css, "Shine where the meaning is"). One per
 * card at most, and none where the card is already short enough to read
 * at a glance (the industry tiles).
 *
 * Each phrase must appear word for word in its text; keyPhrases.test.ts
 * checks that, so an edit to the copy cannot leave a highlight behind.
 * Phrases never include a product name (those are links).
 */

/** Module cards: what it does that a spreadsheet or a generic tool does not. */
export const MODULE_KEY: Record<ModuleSlug, string> = {
  assist: "from your own files, with the source",
  care: "instead of Word and Excel",
  bookings: "attendance recorded automatically",
  dispatch: "tracked to completion",
  fleet: "expiry alerts",
  rosters: "cover proposed for absences",
  reports: "instead of spreadsheets rebuilt every month",
  sites: "including the first year of hosting",
};

/** Ways to buy, by name: what separates the three. */
export const WAY_KEY: Record<string, string> = {
  Ready: "Switch on the parts you need.",
  Customised: "Your screens, forms, rules and reports",
  "Custom build": "When nothing fits",
};

/** Grants, by id: the condition or limit that decides whether it fits. */
export const GRANT_KEY: Record<string, string> = {
  edge: "three or more parts of your business",
  tss: "for up to 3 years",
  ccf: "50% of years 2 and 3",
};

/** How StarTech works, by lead: only where the heading does not say it. */
export const HOW_KEY: Record<string, string> = {
  "One person, start to finish": "no hand-offs",
};

/** FAQ answers, by question: the direct answer. */
export const FAQ_KEY: Record<string, string> = {
  "Is StarTech Suite ready to use today?": "Not yet.",
  "We are not a charity, a transport firm, a field service company or a school. Is it for us?": "Probably.",
  "What if the way we work does not fit the standard version?": "That is what customising is for",
  "What does it cost after the first year?": "From month 13 there is a monthly fee",
  "How do the grants work?": "Nothing is started, invoiced or paid before you apply.",
  "Is GST added to the prices?": "every price on this site is final",
  "Who owns the system and our data?": "Your data is yours",
  "What happens if Robert is unavailable?": "the system is documented and tested",
};
