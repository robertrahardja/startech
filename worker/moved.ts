import { LOCALE_CODES } from "./locale-markup";

/**
 * Pages that became part of another page, and where they went, so links
 * already shared keep working (a 301, in every language).
 *
 * /explainers is the "Education and training" part of /3d since 1 Jan 2027 (Robert:
 * "it should be designed into /3d. Otherwise its 2 clicks down").
 */
const EXPLAINERS = new RegExp(`^(/(?:${LOCALE_CODES.filter((l) => l !== "en").join("|")}))?/explainers/?$`);

export function movedTo(pathname: string): string | null {
  const m = EXPLAINERS.exec(pathname);
  return m ? `${m[1] ?? ""}/3d#explainers` : null;
}
