/**
 * What a client says: the last sentence is on the homepage's first screen and
 * opens the rest (components/home/HomeStory.tsx). In English, only wording
 * the client approved, exactly as approved. The other languages translate
 * that (i18n/suite/<locale>.json) and say so beside it.
 * Approvals are logged in startech_marketing/gtm/testimonial-follow-ups.md.
 */
export const TESTIMONIAL = {
  // Approved on WhatsApp, 2 Jan 2027.
  before:
    "StarTech Innovation rebuilt the system we use to run our car export business. Our cars, customers and payments are now together in one place. When we ask for a change, Robert listens and responds quickly.",
  last: "I'd recommend StarTech to other companies that need a system built around the way they work.",
  country: "Japan",
};

/** As the client writes them, in every language. */
export const CLIENT = {
  name: "Francisco Diaz",
  role: "Director",
  company: "Venture Capital Co., Ltd",
};
