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
- **Light is "daylight through the logo"** (redesigned 26 Dec 2026, after
  Robert: "It's just white instead of what the colors fit our colors. There
  is no gradient, elegance etc"). The first version was plain ink on white:
  the dark theme gets its mood from one blue glow on black, and on white
  that glow disappears, so every section was grey-white. The light theme
  now carries the brand with the logo's own colours (`#3B6BFF`, `#9B6BD8`,
  `#F0A6D0`):
  - **Tinted paper and ink, never pure white and black.** Page `#f8f7fc`,
    text `#17142f`, secondary text `#3f3a5c`, borders `#dedaee`: neutrals
    that lean to the logo's violet, as Radix Colors and Refactoring UI
    advise. Cards stay pure white so they lift off the paper.
  - **A sky behind every page opening.** `src/components/LightMesh.tsx`:
    large radial fields of blue, violet and pink over a lavender base, each
    drifting on its own 34-45 s loop (still with reduced motion), a soft
    diagonal ribbon of the gradient behind the business card, and a fine
    print grain so the gradients do not band. Hidden in the dark theme.
    The homepage gets the full sky; other openings a quieter one.
  - **Colour bands between sections.** On the homepage, "Three ways to
    buy", "Grants" and "What StarTech has built before" sit on soft washes
    of the brand colours, so the long page alternates paper and colour.
  - **The close is a dawn.** The booking form sits as frosted paper on all
    three colours; the footer is lavender under a gradient hairline.
  - **Shadows are tinted, layered and violet**, not grey (Josh Comeau,
    "Designing Beautiful Shadows in CSS"). Cards get a gradient edge on
    hover; module icons sit in small gradient tiles.
  - **Gradients mix in OKLCH**, so blue to pink passes through a clean
    violet, not a grey middle (Chrome for Developers). The build turns
    these into plain colour stops every browser understands.
  - Accents are deepened so they clear 4.5:1 on paper and white: links
    `#3150dc`, pink `#b13f8f`, gold `#8a6211`; gradient text runs
    `#2b59f0` → `#7b4fd6` → `#b13f8f`.
- **Faded text gets exact colours.** Tailwind's `/60`, `/70` fades mix
  toward transparent; on white that drops under 4.5:1 quickly, so each fade
  level used gets an opaque colour that keeps the order.
- **The business card in the home hero stays black**, like the printed card
  on a desk: the dark colours are re-declared inside `.hero-card`, and its
  shadow is lit blue and pink by the sky around it.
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

## Shine where the meaning is (26 Dec 2026)

Robert asked for gradient animation on mouse-over, then rejected the
pointer-following version the same day: "dont follow the pointer. It
highlights the mouse pointer which is useless. Understand the words on the
page. Highlight when needed for understanding on the cards etc. Even then
subtly." and "make it shine or edge shine maybe". So nothing follows the
pointer any more (`src/lib/pointerLight.ts` was removed). Light is used
only where it helps a reader, in both themes:

- **Key phrases.** Each card's deciding phrase, such as "instead of Word
  and Excel" (Care), "three or more parts of your business" (EDGE) or
  "Not yet." (is it ready today?), is set in full ink on a faint violet
  highlighter band. A soft light passes across it once when it reaches
  the reading zone, the top 70% of the screen. 23 phrases on the home
  page: 8 modules, 3 ways to buy, 3 grants, 1 point of how StarTech works
  and 8 FAQ answers (each FAQ answer shines when its question is opened).
  The industry tiles have none: they are short enough already. The phrases
  are in `src/data/keyPhrases.ts`, and `test/key-phrases.test.mjs` fails
  if an edit to the copy leaves one that no longer matches.
- **Why a band, not an underline.** Links on this site are blue and not
  underlined, so an underlined phrase would look like a link that does
  nothing.
- **Edge shine.** Cards that open a page (the eight modules, the industry
  tiles and the Custom page cards) catch a band of blue-violet-pink light
  along their edge when pointed at or tabbed to: this one leads somewhere.
  Cards that only inform get none, so nothing pretends to be a link.
- **Order.** The five steps (preview call to support) are joined by one
  blue-to-pink line that draws from the first step to the last as it is
  read, each number lighting as the line reaches it.
- **Kept from before:** the gradient buttons' colours flow when pointed at
  (the stops slide, so at rest each is exactly the gradient it was), and
  in the light theme the colour bands glide as the page scrolls (large
  screens, browsers with scroll-driven animation).

With reduced motion nothing moves: the phrases rest on their band, the
steps line is drawn, and hover changes only the border and shadow.

Why a new trigger: the site's `useInView` marks everything visible after
3 seconds even when it is off screen (a safety net so content never stays
hidden). An effect tied to it plays unseen below the fold. The shine and
the steps line use `src/hooks/useReadingZone.ts` instead, with no timer:
if it never fires, the words simply stay in ink, which is safe. The 3
second net also means most fade-ins below the fold finish before anyone
scrolls to them; that is older than this change and not touched here.

Choosing one phrase per card is my judgment, from what each card says and
what a buyer needs to decide. The phrases are copy choices, so Robert may
want to change them.

## Wide screens (26 Dec 2026)

Robert's screenshot at about 2400 px wide: "why so bad on big screen?"
Three causes, all fixed:

- **The colour stopped in hard vertical lines.** `#root` had a 1800 px
  cap (2 Sep 2026). Every background was boxed into it: invisible on
  black, plain on the light sky. The cap is gone; each section already
  holds its text to the 1280 px column, and the backgrounds now run edge
  to edge. The Ask button keeps its own 1800 px frame.
- **An empty band under the hero.** The hero was forced to 92% of the
  screen height; on a tall screen that left about 400 px of nothing. It
  is now `min(92vh, 60rem)`, so the next section starts in view. The dark
  hero's glows fade out at the bottom instead of being cut by the shorter
  hero.
- **Two left edges.** The menu and the hero put their side padding
  outside the column, every other section inside it: a 32 px step on any
  screen over 1344 px. Both now use a 76rem column (80rem less 2rem a
  side), and the four edges (menu, hero, sections, footer) meet at every
  width from 390 to 2560 px. From 1280 px up the business card has a fixed
  28rem column, so the three hero buttons stay on one row (they need
  695 px; the text column now gives 720).

## How it was checked (25 Dec, redesign re-checked 26 Dec 2026)

- A contrast scan of 22 pages in light mode (every text element against
  the colour actually behind it, WCAG 1.4.3): 0 failures.
- Text on the colour (the sky, the bands, the dawn, the footer) was
  checked against the real pixels: with all text hidden, each line's
  background was photographed and the worst pixel measured against the
  text colour. 696 lines on 8 pages at desktop and phone width: 0 below
  AA. Gradient text is checked by its stops, which all clear 4.5:1.
- The dark theme is unchanged: a full-page dark screenshot of the homepage
  is pixel-identical before and after the redesign.
- The same scan in dark mode found 18 low spots that were there before
  this change (on /charities and /solutions); not changed here.
- Headless Chromium on desktop and phone: switch, saved choice after
  reload, device setting, 3D map switching while open, film in light.
- `text-check.cjs` at 8 widths on /, /suite, /3d, /charities and
  /solutions: clean (the last two also in dark).
- Not tested: Safari, Firefox, real phones.

## Sources

Redesign (26 Dec 2026):

- Radix Colors, "Composing a palette" (pick the grey tinted with the hue
  nearest your accent):
  <https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette>
- Refactoring UI, "Building your color palette" (greys don't have to be
  grey): <https://www.refactoringui.com/previews/building-your-color-palette>
- Josh W. Comeau, "Designing Beautiful Shadows in CSS" (layered shadows
  tinted with the background's hue):
  <https://www.joshwcomeau.com/css/designing-shadows/>
- Chrome for Developers, "Access more colors and new spaces" (OKLCH
  interpolation avoids the grey dead zone):
  <https://developer.chrome.com/docs/css-ui/access-colors-spaces>
- Material Design, tone-based surfaces (neutral surfaces carry a little of
  the brand's chroma): <https://material.io/blog/tone-based-surface-color-m3>
- bram.us on Stripe's gradient (a mesh of soft colour fields; Stripe uses
  WebGL, here plain CSS radial gradients do the same at no script cost):
  <https://www.bram.us/2021/10/13/how-to-create-the-stripe-website-gradient-effect>

What the design takes from each is my judgment; the sources give the
principles, not this exact design.

First version (25 Dec 2026):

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
