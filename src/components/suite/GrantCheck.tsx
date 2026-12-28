import { useId, type KeyboardEvent, type ReactNode } from "react";
import { useForm } from "@tanstack/react-form";
import { haptic } from "../../lib/haptics";
import {
  checkCharity,
  checkCompany,
  type Answer,
  type CharityAnswers,
  type CompanyAnswers,
} from "../../lib/grantCheck";
import { useSuite } from "../../i18n/suiteText";
import Link from "../solutions/Link";
import { Reveal, Section, SectionHead } from "./ui";

/**
 * The one-minute check on /grants: a few yes/no questions, and which grant is
 * likely to fit (Robert, 28 Dec 2026). A TanStack form that is never sent:
 * the answers stay in the page, and the result is worked out as they change
 * (lib/grantCheck.ts). Wording: GRANT_CHECK in data/suite.ts.
 *
 * Two tabs, company and charity, each keeping its answers. The questions only
 * agencies are asked are greyed out, and cleared, unless the charity says it
 * is a social service agency. The result is announced politely.
 */

type Kind = "company" | "charity";
const KINDS: Kind[] = ["company", "charity"];
const COMPANY_QUESTIONS = ["registered", "local", "office", "sme"] as const;
const CHARITY_QUESTIONS = ["registered", "ssa"] as const;
const AGENCY_QUESTIONS = ["years", "ohfss"] as const;

const EXTERNAL =
  "inline-flex min-h-[44px] items-center underline underline-offset-4 decoration-st-border hover:text-st-text hover:decoration-st-text";

const DEFAULTS = {
  kind: "company" as Kind,
  company: { registered: "", local: "", office: "", sme: "" } as CompanyAnswers,
  charity: { registered: "", ssa: "", years: "", ohfss: "" } as CharityAnswers,
};

export function GrantCheck() {
  const { GRANT_CHECK: c } = useSuite();
  const id = useId();
  const form = useForm({ defaultValues: DEFAULTS });

  const tabId = (kind: Kind) => `${id}-tab-${kind}`;
  const panelId = (kind: Kind) => `${id}-panel-${kind}`;

  return (
    <Section id="check">
      <SectionHead label={c.eyebrow} title={c.title} sub={c.sub} />
      <Reveal className="card mt-10 max-w-4xl rounded-2xl p-5 sm:p-8">
        <form noValidate aria-label={c.title} onSubmit={(e) => e.preventDefault()}>
          <form.Field name="kind">
            {(field) => {
              const select = (kind: Kind, focus = false) => {
                if (kind !== field.state.value) haptic("select");
                field.handleChange(kind);
                if (focus) document.getElementById(tabId(kind))?.focus();
              };
              const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
                const at = KINDS.indexOf(field.state.value);
                const next =
                  e.key === "ArrowRight" ? KINDS[(at + 1) % KINDS.length]
                  : e.key === "ArrowLeft" ? KINDS[(at + KINDS.length - 1) % KINDS.length]
                  : e.key === "Home" ? KINDS[0]
                  : e.key === "End" ? KINDS[KINDS.length - 1]
                  : null;
                if (next) {
                  e.preventDefault();
                  select(next, true);
                }
              };
              return (
                <div role="tablist" aria-label={c.tabsLabel} className="grid w-full grid-cols-2 gap-1 rounded-xl border border-st-border p-1 sm:inline-grid sm:w-auto">
                  {KINDS.map((kind) => {
                    const selected = field.state.value === kind;
                    return (
                      <button
                        key={kind}
                        type="button"
                        role="tab"
                        id={tabId(kind)}
                        aria-selected={selected}
                        aria-controls={panelId(kind)}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => select(kind)}
                        onKeyDown={onKeyDown}
                        className={`min-h-[44px] min-w-0 rounded-lg px-2 py-2 text-[14px] leading-tight tracking-wide transition-colors sm:min-w-[7.5rem] sm:px-5 duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-st-blue-light ${
                          selected ? "bg-st-surface text-st-text" : "text-st-text-muted hover:text-st-text"
                        }`}
                      >
                        {c.tabs[kind]}
                      </button>
                    );
                  })}
                </div>
              );
            }}
          </form.Field>

          <form.Subscribe selector={(s) => s.values.kind}>
            {(kind) => (
              <>
                <div role="tabpanel" id={panelId("company")} aria-labelledby={tabId("company")} hidden={kind !== "company"} className="mt-6">
                  {COMPANY_QUESTIONS.map((q) => (
                    <form.Field key={q} name={`company.${q}`}>
                      {(field) => (
                        <Question
                          name={`${id}-company-${q}`}
                          question={c.company[q]}
                          value={field.state.value}
                          onChange={(v) => field.handleChange(v)}
                          yes={c.yes}
                          no={c.no}
                          hint={
                            q === "sme" ? (
                              <>
                                {c.company.smeHint}{" "}
                                <a href={c.company.smeSource.href} target="_blank" rel="noopener noreferrer" className={EXTERNAL}>
                                  {c.company.smeSource.label} ↗
                                </a>
                              </>
                            ) : undefined
                          }
                        />
                      )}
                    </form.Field>
                  ))}
                </div>

                <div role="tabpanel" id={panelId("charity")} aria-labelledby={tabId("charity")} hidden={kind !== "charity"} className="mt-6">
                  {CHARITY_QUESTIONS.map((q) => (
                    <form.Field
                      key={q}
                      name={`charity.${q}`}
                      listeners={{
                        onChange: ({ value }) => {
                          // Not an agency: the agency-only answers no longer apply.
                          if (q === "ssa" && value !== "yes") {
                            for (const a of AGENCY_QUESTIONS) form.setFieldValue(`charity.${a}`, "");
                          }
                        },
                      }}
                    >
                      {(field) => (
                        <Question
                          name={`${id}-charity-${q}`}
                          question={c.charity[q]}
                          value={field.state.value}
                          onChange={(v) => field.handleChange(v)}
                          yes={c.yes}
                          no={c.no}
                        />
                      )}
                    </form.Field>
                  ))}
                  <form.Subscribe selector={(s) => s.values.charity.ssa !== "yes"}>
                    {(disabled) =>
                      AGENCY_QUESTIONS.map((q) => (
                        <form.Field key={q} name={`charity.${q}`}>
                          {(field) => (
                            <Question
                              name={`${id}-charity-${q}`}
                              question={c.charity[q]}
                              value={field.state.value}
                              onChange={(v) => field.handleChange(v)}
                              yes={c.yes}
                              no={c.no}
                              disabled={disabled}
                              hint={c.charity.ssaOnly}
                            />
                          )}
                        </form.Field>
                      ))
                    }
                  </form.Subscribe>
                </div>
              </>
            )}
          </form.Subscribe>

          <form.Subscribe selector={(s) => s.values}>
            {(values) => <Result kind={values.kind} company={values.company} charity={values.charity} />}
          </form.Subscribe>

          <p className="mt-4 text-[13px] leading-[1.6] text-st-text-muted">{c.note}</p>
        </form>
      </Reveal>
    </Section>
  );
}

/** One yes/no question: a radio group with 44px targets. */
function Question({
  name,
  question,
  value,
  onChange,
  yes,
  no,
  hint,
  disabled = false,
}: {
  name: string;
  question: string;
  value: Answer;
  onChange: (value: Answer) => void;
  yes: string;
  no: string;
  hint?: ReactNode;
  disabled?: boolean;
}) {
  const labelId = `${name}-label`;
  const hintId = `${name}-hint`;
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelId}
      aria-describedby={hint ? hintId : undefined}
      aria-disabled={disabled || undefined}
      className={`grid grid-cols-1 gap-1 border-t border-st-border py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8 ${
        disabled ? "opacity-50" : ""
      }`}
    >
      <div className="min-w-0 py-1">
        <p id={labelId} className="text-[15px] leading-[1.5] text-st-text">
          {question}
        </p>
        {hint && (
          <p id={hintId} className="mt-0.5 text-[13px] leading-[1.5] text-st-text-muted">
            {hint}
          </p>
        )}
      </div>
      <div className="flex gap-8">
        {(["yes", "no"] as const).map((v) => (
          <label
            key={v}
            className={`flex min-h-[44px] min-w-[4.5rem] items-center gap-3 text-[14px] text-st-text ${
              disabled ? "cursor-not-allowed" : "cursor-pointer"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={v}
              checked={value === v}
              disabled={disabled}
              onChange={() => {
                haptic("tick");
                onChange(v);
              }}
              className="tap-radio disabled:cursor-not-allowed"
            />
            {v === "yes" ? yes : no}
          </label>
        ))}
      </div>
    </div>
  );
}

/** What the answers point to, announced when it changes. */
function Result({ kind, company, charity }: { kind: Kind; company: CompanyAnswers; charity: CharityAnswers }) {
  const { GRANT_CHECK: c } = useSuite();
  const r = c.result;

  let body: ReactNode;
  let fits = false;
  if (kind === "company") {
    const result = checkCompany(company);
    if (result.kind === "edge") {
      fits = true;
      body = <Outcome title={result.rate === 50 ? r.edge50 : r.edge30} lines={[r.edgeBody]} />;
    } else if (result.kind === "no") {
      body = <Outcome title={r.edgeNo} rules={result.failed.map((rule) => r.edgeRules[rule])} lines={[r.fixedQuote]} />;
    }
  } else {
    const result = checkCharity(charity);
    if (result.kind === "none") {
      body = <Outcome title={r.none} lines={[r.noneBody, r.fixedQuote]} />;
    } else if (result.kind === "ccf" || result.kind === "tss") {
      fits = true;
      body = (
        <Outcome
          title={result.kind === "ccf" ? r.ccf : r.tss}
          lines={[result.kind === "ccf" ? r.ccfBody : r.tssBody]}
          more={{ href: "/charities", label: r.charitiesMore }}
        />
      );
    } else if (result.kind === "not-yet") {
      body = <Outcome title={r.notYet} rules={result.failed.map((rule) => r.notYetRules[rule])} lines={[r.fixedQuote]} />;
    }
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`mt-6 rounded-xl border p-5 transition-colors duration-300 sm:p-6 ${
        fits ? "border-st-blue-light/60 bg-st-surface" : "border-st-border"
      }`}
    >
      {body ?? <p className="text-[14px] leading-[1.6] text-st-text-muted">{r.pending}</p>}
    </div>
  );
}

function Outcome({
  title,
  rules = [],
  lines,
  more,
}: {
  title: string;
  rules?: string[];
  lines: string[];
  more?: { href: string; label: string };
}) {
  return (
    <>
      <p className="font-display text-2xl leading-[1.25] tracking-[-0.02em] text-st-text sm:text-[1.75rem]">{title}</p>
      {rules.length > 0 && (
        <ul className="mt-3 space-y-2 text-[14px] leading-[1.6] text-st-text-muted">
          {rules.map((rule) => (
            <li key={rule} className="flex items-start gap-3">
              <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-st-gold-light/70" />
              <span className="min-w-0">{rule}</span>
            </li>
          ))}
        </ul>
      )}
      {lines.map((line) => (
        <p key={line} className="mt-3 text-[14px] leading-[1.65] text-st-text-muted">
          {line}
        </p>
      ))}
      {more && (
        <Link
          href={more.href}
          className="mt-1 inline-flex min-h-[44px] items-center text-[14px] text-st-blue-light underline-offset-4 hover:underline"
        >
          {more.label}
        </Link>
      )}
    </>
  );
}
