/**
 * /medical: medical explainers (Robert, 30 Dec 2026: "Can this be put on the
 * Startech website? Design well and announce. I don't want the virus but the
 * heart"). One live sample, the beating heart, then what StarTech makes for
 * clinics, teachers and device makers. Plain, professional, no prices, no
 * grants. It explains; it never diagnoses, treats or advises.
 *
 * Rules for this page:
 * - Say what has and has not been checked. No doctor has reviewed the heart
 *   yet (`checked.status`): change that line only when one has signed.
 * - Every figure in FIGURES (pages/MedicalPage.tsx) has a published source.
 * - The credit is required: BodyParts3D is CC BY 4.0.
 * The heart is built in startech_ai multimodal/medical-drawings/live; only
 * the finished files are here (public/demos/heart/).
 */
export const MEDICAL = {
  eyebrow: "Medical explainers",
  isNew: "New",
  headline: "A beating heart you can open.",
  intro:
    "StarTech makes interactive 3D explainers for clinics, teachers and medical device makers. This one beats at 75 a minute. Turn it with your finger, then open it and watch the valves work.",
  open: "Open the heart",
  ask: "Ask for an explainer",
  note: "Works on phones. About 2 MB when you open it.",
  alt: "A 3D model of a human heart seen from the front, with its main arteries in red and veins in blue",
  steps: {
    label: "Inside the heart",
    title: "One beat, in three steps.",
    items: [
      { id: "upper", title: "The upper chambers squeeze", body: "They push a last bit of blood down through the open inflow valves." },
      { id: "lower", title: "The lower chambers squeeze", body: "The inflow valves shut, the outflow valves open, and blood leaves for the lungs and the body." },
      { id: "refill", title: "The heart relaxes and refills", body: "The outflow valves shut. The inflow valves open again and new blood pours in." },
    ],
    colour: "Blue shows blood low in oxygen. Real blood is always red, only darker when it is low in oxygen.",
  },
  checked: {
    label: "How close it is",
    title: "Measured against real hearts.",
    sub: "The shape is a man's anatomy from a public medical atlas. The timing comes from one real heartbeat in an MRI scan. How far each part moves was set to published figures for healthy adults, then measured again on the finished model.",
    status: "This is a sample to show what StarTech can make. No doctor has reviewed it yet, and it is not for diagnosis.",
    caption: "The model beside healthy adults",
    columns: { measure: "Measured", model: "This heart", people: "Healthy adults" },
    rows: [
      { id: "full", measure: "Left lower chamber, full" },
      { id: "squeezed", measure: "Left lower chamber, squeezed" },
      { id: "ringLeft", measure: "Valve ring moves toward the tip, left side" },
      { id: "ringRight", measure: "Valve ring moves toward the tip, right side" },
      { id: "twist", measure: "Twist between base and tip" },
      { id: "wall", measure: "Left wall when relaxed", remark: "Ours is a little thick" },
    ],
    sources: "Averages from MRI studies, give or take one standard deviation. The chamber and wall figures are for men.",
  },
  uses: {
    label: "What StarTech makes",
    title: "For what is hard to picture.",
    items: [
      { title: "Clinics and hospitals", body: "Show a patient what is happening, on a tablet in the room or on a link they open at home." },
      { title: "Teachers and trainers", body: "Let a class stop a heartbeat, turn it and open it, instead of only reading about it." },
      { title: "Medical device makers", body: "Show where your device sits and what it does, inside a body that moves." },
    ],
    formats: "From one model you can have an interactive page, a short film, still pictures and a printed handout.",
  },
  doctor: {
    title: "Your doctor has the last word.",
    body: "StarTech builds from published anatomy, and gives your doctor a checklist of every label, figure and source. Nothing goes live until they approve it. No patient records are needed.",
  },
  cta: {
    title: "What do your patients find hard to picture?",
    sub: "Name the condition, the procedure or the device. Robert replies within one working day.",
    button: "Ask for a quote",
  },
  /** The card on /3d and the line on the homepage. */
  card: {
    title: "Medical explainers",
    body: "A beating 3D heart that opens to show its valves at work, for clinics, teachers and device makers.",
    link: "See the beating heart",
  },
  announce: "Open a beating heart: medical explainers in 3D",
};

export const MEDICAL_FORM = {
  label: "Medical explainers",
  title: "Tell us what you need to explain.",
  subtitle: "Name the condition, the procedure or the device. Robert replies within one working day.",
  placeholder: "What should it explain, and to whom? Where will they see it: in the clinic, in class, on your website? Who will check it?",
  send: "Ask for a quote",
  reassurance: "No charge and no commitment. Every quote is in writing, before any work starts.",
};
