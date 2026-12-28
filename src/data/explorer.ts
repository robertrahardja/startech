import { FILM, type Film } from "./film";

/**
 * /3d: 3D, CAD and animation (Robert, 28 Dec 2026: "1 ok 2 ok 3 build all
 * and offer", on the note gtm/buyers/3d-cad-clients-2026-12/
 * engineering-suite-question.md in startech_marketing). One page for every
 * kind of drawing, model and film, grouped by what the client gets, each
 * with a live sample. Never "engineering" services: StarTech has no
 * professional engineer, so the client's engineer checks the work
 * (Professional Engineers Act s 15(6)). Plain, professional, no prices.
 */
export const EXPLORER = {
  eyebrow: "3D, CAD and animation",
  headline: "Drawings, 3D models and films, made from your design.",
  intro:
    "StarTech makes dimensioned drawings, cutting files, take-apart 3D models, spare-parts catalogues, circuit boards, building models, force studies and films from your design. Each one below is a live sample you can try.",
  index: {
    title: "What StarTech makes.",
    sub: "Every item opens a live sample on this page.",
    items: [
      { id: "drawings", title: "Drawings and workshop files", body: "Dimensioned drawings, laser-cutting files and 3D files for machining." },
      { id: "demo", title: "Take-apart 3D for your website", body: "Buyers turn your product and click any part to see what it is." },
      { id: "parts", title: "Spare-parts catalogues", body: "Find a part by clicking it, then ask for a quote." },
      { id: "boards", title: "Circuit boards", body: "Schematic, board layout and the files a board maker needs." },
      { id: "buildings", title: "Building models", body: "IFC models with every room, wall and door, and a room schedule." },
      { id: "forces", title: "Force studies", body: "How a mechanism behaves under load, through every turn." },
      { id: "films", title: "Films and animation", body: "3D films of products, places and projects." },
      { id: "maps", title: "Live maps", body: "Your vehicles on a map, for your customers and your team." },
    ],
  },
  demo: {
    title: "Try it: a motor on a bracket, 18 parts.",
    sub: "A real CAD assembly, running in your browser. Nothing to install.",
    tips: ["Press Take apart, or use the slider", "Drag to turn, scroll or pinch to zoom", "Click a part to see it alone", "Press Run to turn the moving parts"],
    files: ["Interactive 3D page for your website", "Short explainer film", "A neutral CAD copy for engineers"],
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
  privacy: {
    title: "Your designs stay yours.",
    body: "Anything a web page shows can be downloaded, so parts you mark as confidential are left out of the export entirely, not just hidden. Your source CAD files are never published.",
  },
  film: FILM as Film,
};

export const EXPLORER_FORM = {
  label: "3D, CAD and animation",
  title: "Tell us what you need made.",
  subtitle: "Say what it is and what files you have. Robert replies within one working day.",
  placeholder: "What is it: a part, a product, a board, a building or a film? What files or drawings do you have?",
  send: "Ask for a quote",
  reassurance: "No charge and no commitment. Every quote is in writing, before any work starts.",
};
