/**
 * The 3D/CAD demos released on 28 Dec 2026 (Robert: "do all. I dont need
 * to review. Just release"), from the client research in startech_marketing
 * gtm/buyers/3d-cad-clients-2026-12/. Each demo is a page in public/demos/,
 * framed by Demo3D. Plain, professional, no prices, made-up sample data.
 */

/** /3d: the spare-parts catalogue demo. */
export const PARTS_DEMO = {
  title: "Try it: find a spare part by clicking it.",
  sub: "A sample machine with its parts list. Click a part to see its number, add it to a quote request, or follow the work steps to replace it.",
  tips: ["Search by part name or number", "Add parts to a quote request", "Open Work steps for a step-by-step guide", "Steps are generated from the parts list"],
};

/** /3d: a part from drawing to workshop files (public/demos/drawing/). */
export const DRAWING_DEMO = {
  label: "Drawings",
  title: "Try it: one part, from drawing to workshop files.",
  sub: "A sample bracket with its dimensioned drawing, a 3D model and the files a workshop uses to make it.",
  tips: ["Zoom into the drawing", "Fold and unfold the part in 3D", "Download the PDF, DXF and STEP files"],
  files: ["Dimensioned drawing (PDF)", "Cutting file for laser and CNC (DXF)", "3D file for machining and CAD (STEP)", "File for 3D printing (STL)"],
};

/** /3d: a small circuit board, schematic to files (public/demos/board/). */
export const BOARD_DEMO = {
  label: "Circuit boards",
  title: "Try it: a small sensor board, from schematic to files.",
  sub: "A sample low-voltage board with its schematic, board layers, 3D view and parts list. Not built or tested.",
  tips: ["Turn the board layers on and off", "Click a part to find it on the board", "Download the files a board maker needs"],
  files: ["Schematic (PDF)", "Gerber and drill files for the board maker", "Parts list and placement file for the assembler", "3D model of the board"],
};

/** /3d: a building model in IFC with a room schedule (public/demos/building/). */
export const BUILDING_DEMO = {
  label: "Building models",
  title: "Try it: a small clinic, as a building model.",
  sub: "A sample floor in IFC, the open format architects and facility managers use. Click any room, wall, door or window to see its details.",
  tips: ["Lower the walls to see every room", "Click a room in the schedule", "Download the IFC model"],
  files: ["Building model (IFC)", "Room schedule with areas (CSV)", "3D view for your website"],
};

/** /3d: a mechanism under load, simulated (public/demos/forces/). */
export const FORCES_DEMO = {
  label: "Force studies",
  title: "Try it: a mechanism under load, through one turn.",
  sub: "A sample mechanism, simulated at several loads, with the motor torque traced turn by turn and checked by hand. The figures explain how a design behaves; they are not a safety check.",
  tips: ["Change the load", "Watch where the torque peaks", "See the hand calculation next to the result"],
  files: ["Animated 3D study for your team or website", "Torque and force figures (CSV)", "A short written summary"],
};

/** /3d: films of places and projects, with the community hub sample. */
export const PLACES_FILM = {
  label: "Films and animation",
  title: "Films of places and projects, from one 3D model.",
  sub: "A building, a site or a project, shown from every side: what is on each floor, how to get there, and how it looks by day and by night. Landscape for screens and websites, portrait for social media.",
  points: ["For public agencies, developers, venues and schools", "Floors that lift apart to show what is inside", "Wayfinding from the nearest station or car park", "No words needed, so one film works in every language"],
};

/** /suite/dispatch and /suite/fleet: the tracking link and dispatch board. */
export const TRACKING_DEMO = {
  title: "Try it: the link your customer opens, and the board your team watches.",
  sub: "Sample vans on Singapore streets, sped up. Switch between the customer's phone view and the dispatch board.",
  tips: ["Switch between the customer's link and the dispatch board", "Click a job to open its tracking link", "Move a job to another driver", "All names and vans are sample data"],
};

/** /renovation: 3D drawings, cutting list and quote, with a signed change log. */
export const RENOVATION = {
  eyebrow: "For renovation and interior design firms",
  headline: "One set of numbers, from the floor plan to the quote.",
  intro:
    "StarTech turns the client's floor plan into 3D drawings, a cutting list and a quote that all use the same measurements. Every change after the first version is logged, and the homeowner signs it off before work starts.",
  demo: {
    title: "Try it: the kitchen in a sample flat.",
    sub: "Move and resize the cabinets, and the cutting list and quote follow. Send version 1, make a change, then sign it off as the homeowner.",
    tips: ["Drag or resize a cabinet along a wall", "Open the cutting list and the quote", "Send version 1, then change something", "Sign version 2 as the homeowner"],
  },
  get: {
    title: "Drawing, cutting list and quote, always in step.",
    items: [
      {
        title: "3D drawings from the real plan",
        body: "Drawn from the client's own floor plan, with dimensions on every cabinet.",
        points: ["Plan view with dimensions", "A 3D view the homeowner can turn", "Finishes shown as chosen", "Cabinets cannot run into a door or window"],
      },
      {
        title: "Cutting list and quote",
        body: "Made from the same drawing, so one change updates all three.",
        points: ["Panel sizes, edge banding and hardware counts", "Quote quantities filled in for you", "Your own rates set the prices", "Printable for the workshop and the client"],
      },
      {
        title: "A signed change log",
        body: "Every change after version 1 is recorded, and the homeowner approves it in writing.",
        points: ["What changed, before and after", "Typed name, signature and date", "Each signed version is locked", "One record both sides can keep"],
      },
    ],
  },
  why: {
    title: "Most renovation disputes are about which version was agreed.",
    body: "A cabinet drawn at one length and quoted at another, or a change agreed only in a chat message, is where arguments start. When the drawing, the cutting list and the quote come from one set of numbers, and every change is signed, there is one version to point to.",
  },
  who: {
    title: "For firms that draw, quote and build.",
    items: [
      { title: "Interior design firms", body: "Show the homeowner exactly what they are approving, and keep every revision." },
      { title: "Renovation contractors", body: "Quote from the drawing, not from a separate spreadsheet." },
      { title: "Carpentry workshops", body: "Cut from a list that matches the approved drawing." },
      { title: "Kitchen and wardrobe specialists", body: "Fitted furniture planned to the millimetre, wall by wall." },
    ],
  },
  how: {
    title: "From your floor plans to your team.",
    steps: [
      { title: "Send a plan", body: "A floor plan with key measurements, from a PDF, a photo or your own site measure." },
      { title: "Check the measurements", body: "Anything the plan does not show is asked, never guessed." },
      { title: "Try it on real jobs", body: "Your team uses it on a private link with one or two current projects." },
      { title: "Go live", body: "Set up for your team, with your own rates and finishes, on an agreed date." },
    ],
  },
};

export const RENOVATION_FORM = {
  label: "Renovation drawings and quotes",
  title: "Tell us how your team quotes today.",
  subtitle: "Say what you draw in, how you quote and how changes are agreed. Robert replies within one working day.",
  placeholder: "What do you draw and quote in today? How many projects a month? How are changes agreed with homeowners?",
  send: "Ask for a quote",
  reassurance: "No charge and no commitment. Every quote is in writing, before any work starts.",
};
