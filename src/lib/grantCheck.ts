// The one-minute grant check on /grants (components/suite/GrantCheck.tsx):
// which Singapore grant is likely to fit, from a few yes/no answers. Pure, so
// the tests can run it. The rules and wording are in data/suite.ts
// (GRANT_CHECK); nothing is sent or stored.

/** Not answered yet, yes or no. */
export type Answer = "" | "yes" | "no";

export interface CompanyAnswers {
  /** Registered and operating in Singapore. */
  registered: Answer;
  /** At least 30% owned by Singapore citizens or permanent residents. */
  local: Answer;
  /** Run from a business address, not from home. */
  office: Answer;
  /** An SME under Enterprise Singapore's definition. */
  sme: Answer;
}

export interface CharityAnswers {
  /** A registered charity or IPC in Singapore. */
  registered: Answer;
  /** A social service agency: an NCSS member or funded by MSF. */
  ssa: Answer;
  /** Running at least 2 years (asked of agencies only). */
  years: Answer;
  /** A valid OHFSS assessment (asked of agencies only). */
  ohfss: Answer;
}

/** The EDGE rules a company can fail, in the order they are asked. */
export const COMPANY_RULES = ["registered", "local", "office"] as const;
export type CompanyRule = (typeof COMPANY_RULES)[number];

/** NCSS's scheme rules an agency can fail, in the order they are asked. */
export const AGENCY_RULES = ["years", "ohfss"] as const;
export type AgencyRule = (typeof AGENCY_RULES)[number];

export type CompanyResult =
  | { kind: "pending" }
  | { kind: "edge"; rate: 50 | 30 }
  | { kind: "no"; failed: CompanyRule[] };

export type CharityResult =
  | { kind: "pending" }
  | { kind: "none" }
  | { kind: "ccf" }
  | { kind: "tss" }
  | { kind: "not-yet"; failed: AgencyRule[] };

/**
 * EDGE: any "no" to the first three rules rules it out, naming each failed
 * rule. All three yes: up to 50% for an SME, up to 30% otherwise.
 */
export function checkCompany(a: CompanyAnswers): CompanyResult {
  const failed = COMPANY_RULES.filter((rule) => a[rule] === "no");
  if (failed.length) return { kind: "no", failed };
  if (COMPANY_RULES.every((rule) => a[rule] === "yes") && a.sme) {
    return { kind: "edge", rate: a.sme === "yes" ? 50 : 30 };
  }
  return { kind: "pending" };
}

/**
 * Charities: neither grant without registration. A registered charity or IPC
 * that is not a social service agency: the Charities Capability Fund. An
 * agency: NCSS's scheme if it has run 2 years and holds a valid OHFSS
 * assessment, otherwise not yet (the fund leaves agencies to NCSS).
 */
export function checkCharity(a: CharityAnswers): CharityResult {
  if (a.registered === "no") return { kind: "none" };
  if (a.registered !== "yes" || !a.ssa) return { kind: "pending" };
  if (a.ssa === "no") return { kind: "ccf" };
  const failed = AGENCY_RULES.filter((rule) => a[rule] === "no");
  if (failed.length) return { kind: "not-yet", failed };
  if (AGENCY_RULES.every((rule) => a[rule] === "yes")) return { kind: "tss" };
  return { kind: "pending" };
}
