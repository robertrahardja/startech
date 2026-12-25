import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { setTheme, useTheme, type ThemePref } from "../lib/theme";

/** Sun, moon and device: the three choices, drawn as 24-unit line icons. */
function ThemeIcon({ kind, className = "h-4 w-4" }: { kind: ThemePref; className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden="true">
      {kind === "light" && (
        <path
          strokeLinecap="round"
          d="M12 3v1.5M12 19.5V21M4.6 4.6l1.1 1.1M18.3 18.3l1.1 1.1M3 12h1.5M19.5 12H21M4.6 19.4l1.1-1.1M18.3 5.7l1.1-1.1M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
        />
      )}
      {kind === "dark" && (
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.4 14.6A8.5 8.5 0 0 1 9.4 3.6a8.5 8.5 0 1 0 11 11Z" />
      )}
      {kind === "system" && (
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5h16v10H4zM9 19.5h6M12 15.5v4" />
      )}
    </svg>
  );
}

const CHOICES: ThemePref[] = ["light", "dark", "system"];

function useLabels() {
  const { t } = useI18n();
  return {
    title: t.nav.theme,
    label: { light: t.nav.themeLight, dark: t.nav.themeDark, system: t.nav.themeSystem } as Record<ThemePref, string>,
  };
}

/**
 * Theme for the mobile menu: three choices in a row, like the language row
 * beneath it. A dropdown would be clipped by the sheet's scroll container.
 */
export function ThemeRow() {
  const { pref } = useTheme();
  const { title, label } = useLabels();
  return (
    <div role="group" aria-label={title} className="mx-auto flex w-fit gap-1 rounded-xl border border-st-border p-1">
      {CHOICES.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => setTheme(c)}
          aria-pressed={pref === c}
          className={`flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-[13px] transition-colors duration-200 ${
            pref === c ? "bg-st-surface text-st-text" : "text-st-text-muted active:text-st-text"
          }`}
        >
          <ThemeIcon kind={c} />
          {label[c]}
        </button>
      ))}
    </div>
  );
}

/**
 * Theme menu in the header, beside the language menu and built the same way.
 * The button shows the theme in use (sun or moon). The menu offers light,
 * dark, or following the device, which is the default.
 */
export default function ThemeSwitcher({ className = "" }: { className?: string }) {
  const { pref, theme } = useTheme();
  const { title, label } = useLabels();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${title}: ${label[pref]}`}
        title={title}
        className="flex min-h-[44px] min-w-[36px] items-center justify-center px-2 text-st-text-muted transition-colors duration-300 hover:text-st-text"
      >
        <ThemeIcon kind={theme} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={title}
          className="absolute right-0 top-full z-50 mt-2 min-w-[11rem] overflow-hidden rounded-xl border border-st-border bg-st-bg-card py-1 shadow-lg"
        >
          {CHOICES.map((c) => (
            <button
              key={c}
              type="button"
              role="menuitemradio"
              aria-checked={pref === c}
              onClick={() => {
                setTheme(c);
                setOpen(false);
              }}
              className={`flex min-h-[44px] w-full items-center gap-3 px-4 text-left text-[13px] transition-colors duration-200 ${
                pref === c ? "text-st-blue-light" : "text-st-text-muted hover:bg-st-surface hover:text-st-text"
              }`}
            >
              <ThemeIcon kind={c} />
              <span className="flex-1">{label[c]}</span>
              {pref === c && (
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
