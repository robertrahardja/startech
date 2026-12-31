import { useEffect } from "react";
import { useI18n } from "../i18n";
import UpdatesSignup from "../components/UpdatesSignup";
import { Actions, PageIntro, Section } from "../components/suite/ui";

/**
 * /updates: what StarTech's quarterly update contains, and the sign-up.
 * The footer carries the same form, so the footer leaves it out here.
 */
export default function UpdatesPage() {
  const { t } = useI18n();
  const m = t.updates;

  useEffect(() => {
    const previous = document.title;
    document.title = `${m.title} · StarTech Innovation`;
    return () => {
      document.title = previous;
    };
  }, [m.title]);

  return (
    <>
      <PageIntro model="letter" eyebrow={m.eyebrow} title={m.title} intro={m.intro}>
        <Actions primary={{ href: "#start", label: m.send }} />
      </PageIntro>
      <Section id="start">
        <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
        <div>
        <h2 className="text-3xl leading-[1.15] tracking-[-0.03em] text-st-text sm:text-4xl">{m.containsTitle}</h2>
        <ul className="mt-6 space-y-2.5">
          {m.contains.map((line) => (
            <li key={line} className="flex gap-3 text-[15px] leading-[1.7] text-st-text-muted">
              <span aria-hidden="true" className="mt-[0.8em] h-1 w-1 shrink-0 rounded-full bg-st-blue-light" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[13px] leading-[1.7] text-st-text-muted">{m.confirmNote}</p>

        </div>
        <UpdatesSignup />
        </div>
      </Section>
    </>
  );
}
