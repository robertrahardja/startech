# Light and dark themes

Added 25 Dec 2026 (Robert: "yes. Research and design well. Also make sure
it blends well with the 3D things and videos"). Before this the site was
dark only.

## What a visitor gets

- **Follows the device by default.** A phone or computer set to light gets
  the light site; set to dark gets the dark one. No switch needed.
- **A switch in the header** (sun or moon icon, beside the language menu):
  Light, Dark, or Match device. On phones it is a row of three in the menu
  sheet. The choice is saved in the browser (`localStorage` key
  `st-theme`); "Match device" removes it.
- **No flash of the wrong theme.** A small inline script in `index.html`
  sets `data-theme` on `<html>` before anything is painted, with
  `<meta name="color-scheme" content="dark light">` and a `theme-color`
  that follows the theme.
- **The page changes as one.** Colour transitions are switched off for the
  moment of the change, with a short cross-fade where the browser supports
  view transitions (not with reduced motion).

## Design decisions

- **Dark stays the brand.** The tokens in `@theme` are unchanged. The light
  theme overrides them under `:root[data-theme="light"]` (src/index.css).
- **Light is ink on paper.** Page `#f6f7fa`, cards white with a soft border
  and shadow, text `#0d0e18`. Accents are darker than in dark mode so they
  clear 4.5:1 on white (blue `#0a5fe6`, gold `#8a6211`, pink `#a5408d`).
- **Faded text gets exact colours.** Tailwind's `/60`, `/70` fades mix
  toward transparent; on white that drops under 4.5:1 quickly, so each fade
  level used gets an opaque colour that keeps the order.
- **The business card in the home hero stays black**, like the printed card
  on a white desk: the dark colours are re-declared inside `.hero-card`.
- **Logos swap**: `startech-logo-full.svg` (white lettering) in dark,
  `startech-logo-light.svg` (dark lettering) in light, via the
  `logo-for-dark` / `logo-for-light` classes.
- **Films stay a dark cinema in both themes.** The films are made on
  black; the pop-up player keeps its dark backdrop and `color-scheme: dark`.
  The film buttons and bands follow the page.
- **3D viewers follow the theme**, live. `public/demos/theme-sync.js` reads
  the parent page's `data-theme` (Safari answers `prefers-color-scheme`
  inside an iframe with the system setting, not the page's), then the saved
  choice, then the device. The motor viewer and the Suite map have light
  palettes; the Suite map's glowing packets switch from additive glow
  (invisible on white) to a soft tint. Covers exist for both themes
  (`poster.webp`, `poster-light.webp`), and the frame colour
  (`--st-demo-bg`) matches the viewer's background in each theme.

## How it was checked (25 Dec 2026)

- A contrast scan of 22 pages in light mode (every text element against
  the colour actually behind it, WCAG 1.4.3): 0 failures. It skips text on
  gradients and gradient text; those were checked by hand.
- The same scan in dark mode found 18 low spots that were there before
  this change (on /charities and /solutions); not changed here.
- Headless Chromium on desktop and phone: switch, saved choice after
  reload, device setting, 3D map switching while open, film in light.
- `text-check.cjs` at 8 widths on /, /suite and /3d: clean.
- Not tested: Safari, Firefox, real phones.

## Sources

- web.dev, "Improve dark mode default with color-scheme and a meta tag":
  <https://web.dev/articles/color-scheme>
- web.dev, "prefers-color-scheme: Hello darkness, my old friend":
  <https://web.dev/articles/prefers-color-scheme>
- Chrome, dark mode guidance (iframes and Safari, the `change` event):
  <https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/dark-mode>
- MDN, `<meta name="color-scheme">`:
  <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/color-scheme>
- Nielsen Norman Group, dark mode (light mode reads better for most
  people; offer the choice): <https://www.nngroup.com/articles/dark-mode/>
- Why a two-state toggle is wrong (keep "follow the device"):
  <https://cheeaun.github.io/dark-mode-wrong/>
