import assert from "node:assert/strict";
import { test } from "node:test";
import { checkCharity, checkCompany } from "../src/lib/grantCheck.ts";
import { GRANT_CHECK } from "../src/data/suite.ts";

// The one-minute check on /grants (src/lib/grantCheck.ts): which grant is
// likely to fit, from yes/no answers. Rules as on /grants and /charities.

const company = (answers) => checkCompany({ registered: "", local: "", office: "", sme: "", ...answers });
const charity = (answers) => checkCharity({ registered: "", ssa: "", years: "", ohfss: "", ...answers });
const ALL_YES = { registered: "yes", local: "yes", office: "yes" };

test("company: EDGE up to 50% for an SME, up to 30% otherwise", () => {
  assert.deepEqual(company({ ...ALL_YES, sme: "yes" }), { kind: "edge", rate: 50 });
  assert.deepEqual(company({ ...ALL_YES, sme: "no" }), { kind: "edge", rate: 30 });
});

test("company: each failed rule is named, in the order asked, whatever else is answered", () => {
  assert.deepEqual(company({ registered: "no" }), { kind: "no", failed: ["registered"] });
  assert.deepEqual(company({ ...ALL_YES, local: "no", sme: "yes" }), { kind: "no", failed: ["local"] });
  assert.deepEqual(company({ registered: "no", local: "yes", office: "no", sme: "no" }), {
    kind: "no",
    failed: ["registered", "office"],
  });
});

test("company: no result until the answers decide it", () => {
  assert.deepEqual(company({}), { kind: "pending" });
  assert.deepEqual(company(ALL_YES), { kind: "pending" });
  assert.deepEqual(company({ registered: "yes", local: "yes", sme: "yes" }), { kind: "pending" });
});

test("charity: not registered means neither grant", () => {
  assert.deepEqual(charity({ registered: "no" }), { kind: "none" });
  assert.deepEqual(charity({ registered: "no", ssa: "yes", years: "yes", ohfss: "yes" }), { kind: "none" });
});

test("charity: a registered charity or IPC that is not an agency gets the Charities Capability Fund", () => {
  assert.deepEqual(charity({ registered: "yes", ssa: "no" }), { kind: "ccf" });
});

test("charity: an agency gets NCSS's scheme with 2 years and a valid OHFSS assessment, otherwise not yet", () => {
  assert.deepEqual(charity({ registered: "yes", ssa: "yes", years: "yes", ohfss: "yes" }), { kind: "tss" });
  assert.deepEqual(charity({ registered: "yes", ssa: "yes", years: "no", ohfss: "yes" }), { kind: "not-yet", failed: ["years"] });
  assert.deepEqual(charity({ registered: "yes", ssa: "yes", years: "no", ohfss: "no" }), {
    kind: "not-yet",
    failed: ["years", "ohfss"],
  });
  assert.deepEqual(charity({ registered: "yes", ssa: "yes", ohfss: "no" }), { kind: "not-yet", failed: ["ohfss"] });
  assert.deepEqual(charity({ registered: "yes", ssa: "yes", years: "yes" }), { kind: "pending" });
});

test("charity: no result until registration and agency status are known", () => {
  assert.deepEqual(charity({}), { kind: "pending" });
  assert.deepEqual(charity({ ssa: "no" }), { kind: "pending" });
  assert.deepEqual(charity({ registered: "yes" }), { kind: "pending" });
});

test("the check's wording: a line for every rule it can name, the fixed quote, and no dollar amounts", () => {
  const r = GRANT_CHECK.result;
  assert.deepEqual(Object.keys(r.edgeRules).sort(), ["local", "office", "registered"]);
  assert.deepEqual(Object.keys(r.notYetRules).sort(), ["ohfss", "years"]);
  assert.match(r.edge50, /50%/);
  assert.match(r.edge30, /30%/);
  assert.equal(r.fixedQuote, "StarTech still gives a fixed quote.");
  assert.equal(GRANT_CHECK.note, "The grant body decides. Nothing is sent or stored.");
  assert.doesNotMatch(JSON.stringify(GRANT_CHECK), /S\$|\$\d/);
});
