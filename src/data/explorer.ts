/**
 * /3d: 3D (Robert, 28 Dec 2026: "1 ok 2 ok 3 build all and offer",
 * on the note gtm/buyers/3d-cad-clients-2026-12/
 * engineering-suite-question.md in startech_marketing). One page for every
 * kind of drawing and model, grouped by what the client gets, each with a
 * live sample. Films moved to /animation the same day (data/animation.ts):
 * their buyers are brands and event clients, not engineers. Never
 * "engineering" services: StarTech has no professional engineer, so the
 * client's engineer checks the work (Professional Engineers Act s 15(6)).
 * Plain, professional, no prices.
 */
export const EXPLORER = {
  eyebrow: "3D",
  headline: "Drawings and 3D models, made from your design.",
  intro:
    "StarTech makes dimensioned drawings, cutting files, take-apart 3D models, spare-parts catalogues, circuit boards, building models and force studies from your design, and explainers for what is hard to picture. Each sample opens live in your browser.",
  samples: {
    title: "Try a sample, then see the files you get.",
  },
  demo: {
    title: "Try it: a motor on a bracket, 18 parts.",
    sub: "A real CAD assembly, running in your browser. Nothing to install.",
    tips: ["Press Take apart, or use the slider", "Drag to turn, scroll or pinch to zoom", "Click a part to see it alone", "Press Run to turn the moving parts"],
    files: ["Interactive 3D page for your website", "Short explainer film", "A neutral CAD copy for engineers"],
  },
  /** The one link to /animation, where the films moved (28 Dec 2026). */
  films: {
    title: "Animation and films",
    body: "Product animation, explainer films, story shorts and LED-wall visuals have their own page.",
    link: "See animation and films",
  },
  maps: {
    title: "Live maps, for your customers and your team.",
    sub: "A tracking link your customer opens, and a dispatch board your team watches, on a 3D map of Singapore. It is part of StarTech Suite.",
    link: "Try the live tracking demo",
  },
  who: {
    title: "For work that is easier to show than to describe.",
    sub: "Anything a workshop, a buyer or a team needs to see before it is made, bought or fixed.",
    items: [
      { title: "Metal shops and machinists", body: "Drawings, cutting files and 3D files that match, from one model." },
      { title: "Machine and equipment makers", body: "Take-apart models, spare-parts catalogues and force studies." },
      { title: "Electronics and hardware makers", body: "Boards, enclosures and fasteners, from schematic to 3D." },
      { title: "Medical and lab devices", body: "How a device goes together, for buyers, trainers and service teams." },
      { title: "Building owners and facility managers", body: "Building models with every room, door and area, ready to explore." },
      { title: "Distributors and spare parts", body: "Find the right part by clicking it, with its number and quantity." },
    ],
  },
  how: {
    title: "From your design to finished files.",
    steps: [
      { title: "Send what you have", body: "A STEP file, drawings, a sketch with dimensions or a floor plan. Anything missing is asked, never guessed." },
      { title: "Every number checked", body: "Sizes, holes and areas are checked by script and by eye, and measured again in the exported files." },
      { title: "Review privately", body: "You try the drawings, models and films on a private link and ask for changes." },
      { title: "Hand over", body: "You receive the files, or they go live on your site, on an agreed date." },
    ],
  },
  engineer: {
    title: "Your engineer stays in charge.",
    body: "StarTech draws, models and animates from your design and dimensions. Your engineer or architect checks every drawing, board and figure before anything is made or built. StarTech does not sign off or certify designs.",
  },
  cta: {
    title: "Have a part, a product or a building to show?",
    sub: "Say what it is and what files you have. Robert replies within one working day.",
    button: "Ask for a quote",
  },
  privacy: {
    title: "Your designs stay yours.",
    body: "Anything a web page shows can be downloaded, so parts you mark as confidential are left out of the export entirely, not just hidden. Your source CAD files are never published.",
  },
};

export const EXPLORER_FORM = {
  label: "3D",
  title: "Tell us what you need made.",
  subtitle: "Say what it is and what files you have. Robert replies within one working day.",
  placeholder: "What is it: a part, a product, a board or a building? What files or drawings do you have?",
  send: "Ask for a quote",
  reassurance: "No charge and no commitment. Every quote is in writing, before any work starts.",
};
