/**
 * Makes public/assets/models/<name>.webp: a still of each page's 3D model
 * (src/home3d/models), shown where the live one can't run. Run it again after
 * changing a model, with the built site served at BASE:
 *   BASE=http://localhost:8931 node scripts/model-stills.mjs [name …]
 */
import { chromium } from "playwright";
import sharp from "sharp";

const PAGES = {
  suite: "/suite",
  "3d": "/3d",
  charities: "/industries/charities",
  transport: "/industries/transport",
  "field-service": "/industries/field-service",
  schools: "/industries/schools",
  grants: "/grants",
  custom: "/custom",
  renovation: "/renovation",
  spreadsheet: "/flyer",
  invoice: "/invoicenow",
  lock: "/singpass",
  letter: "/updates",
  words: "/testimonial",
  demos: "/solutions",
  ...Object.fromEntries(["assist", "care", "bookings", "dispatch", "fleet", "rosters", "reports", "sites"].map((m) => [m, `/suite/${m}`])),
};
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(PAGES);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium",
  args: ["--mute-audio", "--use-angle=gl-egl", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const context = await browser.newContext({ viewport: { width: 1500, height: 900 }, reducedMotion: "reduce" });
const page = await context.newPage();
for (const name of names) {
  await page.goto(`${process.env.BASE}${PAGES[name]}`, { waitUntil: "load" });
  await page.waitForSelector('.opening[data-mode="live"]', { timeout: 20000 });
  await page.addStyleTag({ content: "* { background: none !important; } header, .opening-grid, .opening-wave, [class*=sticky] { visibility: hidden !important; }" });
  await page.waitForTimeout(name === "3d" ? 2500 : 700);
  const box = await page.locator(".opening-stage").boundingBox();
  const shot = await page.screenshot({ clip: { ...box, height: 900 }, omitBackground: true });
  const { size } = await sharp(shot).webp({ quality: 82, alphaQuality: 80 }).toFile(`public/assets/models/${name}.webp`);
  console.log(name, `${Math.round(size / 1024)} KB`);
}
await browser.close();
