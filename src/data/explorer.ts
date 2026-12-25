import { FILM, type Film } from "./film";

/** /3d: the 3D product explorer service. Plain, professional, no prices. */
export const EXPLORER = {
  eyebrow: "3D product explorer",
  headline: "Let buyers take your product apart, on your own website.",
  intro:
    "StarTech turns your CAD files into an interactive 3D model on your website. Visitors turn it, take it apart, and click any part to see its name, quantity, material, size and purpose. The same model becomes a short explainer film for your sales team and social media.",
  demo: {
    title: "Try it: a motor on a bracket, 18 parts.",
    sub: "A real CAD assembly, running in your browser. Nothing to install.",
    tips: ["Press Take apart, or use the slider", "Drag to turn, scroll or pinch to zoom", "Click a part to see it alone", "Press Run to turn the moving parts"],
  },
  get: {
    title: "One model, three ways to use it.",
    items: [
      {
        title: "Interactive exploded view",
        body: "Your product on your website, in true CAD detail, built from your own files.",
        points: ["Numbered parts with name, quantity, material, size and purpose", "Take apart and put back with one click or a slider", "Moving parts can turn on request", "Works on desktop and phone"],
      },
      {
        title: "Explainer film",
        body: "A short film that shows how the product goes together and why it matters.",
        points: ["Landscape for websites, portrait for social media", "Voice-over and captions", "In the languages you sell in", "Played from your site, with no ads around it"],
      },
      {
        title: "Files you own",
        body: "Plain web files that sit on your own site. No subscription and no outside platform.",
        points: ["Fast to load and easy to host", "A neutral CAD copy for engineers", "Reusable for catalogues, trade shows and tenders", "Updated when the design changes, by quote"],
      },
    ],
  },
  who: {
    title: "For products that are easier to show than to describe.",
    sub: "Anything with parts a buyer wants to understand before asking for a quote.",
    items: [
      { title: "Precision engineering", body: "Assemblies, fixtures and machined parts, shown the way an engineer checks them." },
      { title: "Medical and lab devices", body: "How a device goes together, for buyers, trainers and service teams." },
      { title: "Electronics and enclosures", body: "Boards, housings and fasteners, layer by layer." },
      { title: "Industrial equipment", body: "Pumps, motors, valves and machines that are hard to bring to a meeting." },
      { title: "Consumer products", body: "What is inside, and why it lasts, for product pages and launches." },
      { title: "Distributors and spare parts", body: "Find the right part by clicking it, with its name and quantity." },
    ],
  },
  how: {
    title: "From your CAD files to your website.",
    steps: [
      { title: "Send the files", body: "A STEP file with separate parts is best. Drawings or dimensions also work; parts are then modelled for you." },
      { title: "Check every part", body: "Each part is listed and checked for overlaps. Anything that cannot be read from the file is asked, never guessed." },
      { title: "Review privately", body: "You try the model and the film on a private link and ask for changes." },
      { title: "Go live", body: "The files go on your site, or on ours, on an agreed date." },
    ],
  },
  privacy: {
    title: "Your designs stay yours.",
    body: "Anything a web page shows can be downloaded, so parts you mark as confidential are left out of the export entirely, not just hidden. Your source CAD files are never published.",
  },
  film: FILM as Film,
};

export const EXPLORER_FORM = {
  label: "3D product explorer",
  title: "Tell us about your product.",
  subtitle: "Say what the product is and what files you have. Robert replies within one working day.",
  placeholder: "What is the product? Do you have STEP or other CAD files? Where will the model be shown?",
  send: "Ask for a quote",
  reassurance: "No charge and no commitment. Every quote is in writing, before any work starts.",
};
