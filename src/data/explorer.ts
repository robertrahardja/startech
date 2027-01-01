/**
 * /3d: 3D (Robert, 28 Dec 2026: "1 ok 2 ok 3 build all and offer",
 * on the note gtm/buyers/3d-cad-clients-2026-12/
 * engineering-suite-question.md in startech_marketing). One page for every
 * kind of drawing, model and explainer, each with a live sample. Films moved
 * to /animation the same day (data/animation.ts): their buyers are brands and
 * event clients, not engineers. Never "engineering" services: StarTech has no
 * professional engineer, so the client's engineer checks the work
 * (Professional Engineers Act s 15(6)). Plain, professional, no prices.
 *
 * 1 Jan 2027: /explainers merged in (Robert: "I like /explainers but it
 * should be designed into /3d. Otherwise its 2 clicks down", "merge them but
 * design well. Know the hierarchy from a client's pov"). The page is ordered
 * by what clients pay to get done, from the client research (README "What
 * the clients want"): make it right once, find the part, show how it works.
 * Clients never ask for "3D"; they ask for one of these.
 */
export const EXPLORER = {
  eyebrow: "3D",
  headline: "Drawings and 3D models for manufacturing, service and training.",
  intro:
    "Drawings and cutting files a workshop can use as they are, parts catalogues your customers can click, and 3D explainers that show how something works. Every sample runs live in your browser.",
  /** The page's three parts, in the order clients need them. The labels are
   *  also the opening's jump links. */
  needs: {
    make: {
      label: "Design and manufacture",
      title: "Get it right before anything is cut.",
      sub: "One model gives the drawing, the cutting file and the 3D file, so the workshop, the buyer and you agree on the same thing.",
    },
    service: {
      label: "Service and support",
      title: "Help people find the right part.",
      sub: "Catalogues and models where every part, room and vehicle has its name, number and place.",
    },
    explain: {
      label: "Education and training",
      title: "Show how it works.",
      sub: "For patients, students, trainees and buyers: a model they can turn, open and stop, instead of only reading about it.",
    },
  },
  demo: {
    title: "Try it: a motor on a bracket, 18 parts.",
    sub: "A real CAD assembly, running in your browser. Nothing to install.",
    tips: ["Press Take apart, or use the slider", "Drag to turn, scroll or pinch to zoom", "Click a part to see it alone", "Press Run to turn the moving parts"],
    files: ["Interactive 3D page for your website", "Short explainer film", "A neutral CAD copy for engineers"],
  },
  /** The one link to /animation, where the films moved (28 Dec 2026). */
  films: {
    label: "Animation and films",
    title: "Turn the same model into a film.",
    body: "Product animation, explainer films, story shorts and LED-wall visuals have their own page.",
    link: "See animation and films",
  },
  maps: {
    label: "See where it is now",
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
      { title: "Clinics and hospitals", body: "Show people what is happening inside, on a tablet in the room or on a link they open at home." },
      { title: "Teachers and trainers", body: "Let a class stop a heartbeat, turn it and open it, instead of only reading about it." },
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
  /** Who checks: the client's engineer for drawings, their own expert for
   *  an explainer (the two cards of /3d and /explainers, merged). */
  engineer: {
    title: "Your engineer or expert has the last word.",
    body: "StarTech draws, models and animates from your design and from published sources. Your engineer, architect or subject expert checks every drawing, figure and label before anything is made, built or published. StarTech does not sign off or certify designs.",
  },
  cta: {
    title: "What would you like drawn, modelled or explained?",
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
  placeholder: "What is it: a part, a product, a board, a building, or something to explain? What files or drawings do you have?",
  send: "Ask for a quote",
  reassurance: "No charge and no commitment. Every quote is in writing, before any work starts.",
};
