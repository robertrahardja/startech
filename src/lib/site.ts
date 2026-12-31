// Facts about the site that the page and the Worker both need.

export const SITE_URL = "https://startech-innovation.com";
export const SITE_NAME = "StarTech Innovation";

// The words on the business card, and the line under them (approved by Robert,
// 31 Dec 2026; they replaced "Custom software, built around how you work.").
// The slogan is never translated: it is printed in English on the card. The
// line is, in the catalogue (brand.tagline); page titles and link previews
// use this English one.
export const SLOGAN = "Business. Finance. Tech.";
export const TAGLINE = "Custom software, websites, 3D and films, shaped to how you work.";

// StarTech's own accounts (opened 13 Nov 2026, see
// startech_marketing/gtm/channels/social/profiles.md). The profiles link
// back here with ?utm_source=<platform>, so visits from them are measured.
// The footer links to them; the homepage's structured data lists them as
// the same organisation (schema.org sameAs).
export const SOCIAL_PROFILES = [
  { name: "Facebook", href: "https://www.facebook.com/profile.php?id=61596311469671" },
  { name: "Instagram", href: "https://www.instagram.com/startech.innovation/" },
  { name: "YouTube", href: "https://www.youtube.com/@startechinnovation" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/startech-innovation/" },
] as const;
