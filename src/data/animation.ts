/**
 * /animation: animation and films (lead decision, 28 Dec 2026, on Robert's
 * "I want to make an animation page. Or should it go to the 3D page? Design
 * well."). Its own page because the buyers differ from /3d: brands,
 * marketing teams, event and public-sector clients, not manufacturers and
 * engineers. Short on purpose ("make it so I dont have to scroll down too
 * much"): one film in the hero, a small grid, one row of what clients can
 * commission, one contact. Plain, professional, no prices, no grants.
 */

/** Which film a card plays (data/film.ts), or none for a card still in production. */
export type AnimationFilmKey = "hub" | "demos" | "about" | "cartoon" | "keeper" | "plane";

export interface AnimationCard {
  /** Absent: a film in production, shown as a placeholder (no fake content). */
  film?: AnimationFilmKey;
  title: string;
  kind: string;
}

export const ANIMATION = {
  eyebrow: "Animation and films",
  /** The "New" tag beside the eyebrow (30 Dec 2026 launch of Keeper). */
  isNew: "New",
  headline: "StarTech now makes animated films.",
  intro:
    "Commission short animated films, product and explainer animation, cinematic story shorts, LED-wall and event visuals, and motion graphics.",
  /** The film in the hero: Keeper, the first cinematic short. */
  hero: { title: "Keeper", kind: "Cinematic story short, in an anime style", line: "A storm, the last lighthouse, and the small robot left to keep it." },
  /** Anime (Robert, 1 Jan 2027: "I want the anime in part of the website").
   *  The character beside the film can be turned by hand (AnimeTurn.tsx). */
  anime: {
    label: "Anime",
    title: "Anime films, with a character of your own.",
    intro: "The same face, hair and clothes in every shot, so a launch film, a campaign and a series can share one lead.",
    film: { title: "Paper plane", kind: "Sample anime film" },
    alt: "Paper plane, a sample anime film: at sunset, a boy in an orange hoodie looks out over the city from a rooftop",
    turnLabel: "The film's character: turn it to see every side",
    turnHint: "Drag to turn the character",
  },
  films: {
    label: "Sample films",
    cards: [
      { film: "demos", title: "Products, taken apart", kind: "Product animation" },
      { film: "about", title: "StarTech in one minute", kind: "Explainer and motion graphics" },
      { film: "hub", title: "A community hub, in 3D", kind: "Place and building film" },
    ] as AnimationCard[],
    soon: "Coming soon",
    soonNote: "In production",
  },
  /** Character cartoons (Robert, 28 Dec 2026: approved "After you" for its
   *  first public showing, "mark it for schools children explanations etc",
   *  "be creative but elegant"). Never "for kids" in titles or meta: see
   *  startech_marketing gtm/buyers/cartoon-animation-2026-12.md. */
  cartoons: {
    label: "Character cartoons",
    title: "Short cartoons that make a point without a word.",
    intro: "Simple 3D characters and visual comedy. With no dialogue, one film works in any language and for any age.",
    uses: [
      { icon: "school", title: "Schools, children's programmes and explainers", body: "Kindness, safety and cyber wellness explained as a short story a class can discuss." },
      { icon: "campaign", title: "Campaigns and public messages", body: "One clear message for agencies, charities and community events, for screens and social media." },
      { icon: "mascot", title: "Promotions and mascots", body: "A new mascot for a brand, or an existing one brought to life, for social posts, launches and events." },
    ],
    film: { title: "After you", kind: "For schools, children and explainers" },
    alt: "After you, a sample cartoon for schools, children's programmes and explainers: at a bus stop, a robot covers its face with its hand beside a bear in a raincoat",
  },
  commission: {
    label: "What you can commission",
    sub: "Every version comes from the same scenes: landscape for screens, portrait for social media, and the exact size an LED wall needs.",
    items: [
      { icon: "film", title: "Short animated films", body: "For launches, campaigns and websites." },
      { icon: "product", title: "Product and explainer animation", body: "How it works, part by part." },
      { icon: "story", title: "Cinematic story shorts", body: "Characters, places and a story." },
      { icon: "wall", title: "LED-wall and event visuals", body: "Sized to the wall, looped for the stage." },
      { icon: "motion", title: "Motion graphics", body: "Titles, figures and brand animation." },
      { icon: "place", title: "Places and buildings", body: "Floors, routes and day-to-night views." },
    ],
  },
  /** The one link to /3d. */
  threeD: "3D drawings, models and explainers",
  cta: {
    title: "Have a film in mind?",
    sub: "Say what it is for, where it will be shown and roughly how long it should run. Robert replies within one working day.",
    button: "Discuss a film",
  },
  /** CC BY 4.0 asks for this credit wherever the film is shown. */
  credit: "Music in “Products, taken apart”: “Clean Soul” by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0.",
  creditKeeper: "Music in “Keeper”: “Five Armies” by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0.",
  /** Both credits are conditions of use: the piano recordings (CC BY 3.0) and
   *  the movement library (the sentence CMU asks for, word for word). */
  creditAnime:
    "Piano in “Paper plane”: Salamander Grand Piano by Alexander Holm, licensed under CC BY 3.0. Movement: the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.",
};

export const ANIMATION_FORM = {
  label: "Animation and films",
  title: "Tell us about the film.",
  subtitle: "Say what it is for and where it will be shown. Robert replies within one working day.",
  placeholder: "What is the film for, where will it be shown, and how long should it run? Do you have a script, a brand guide or 3D files?",
  send: "Ask for a quote",
  reassurance: "No charge and no commitment. Every quote is in writing, before any work starts.",
};
