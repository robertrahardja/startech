import type { Model } from "../stage";

type Maker = (detail?: string) => Model;
const from = (file: () => Promise<{ default: Maker }>) => () => file().then((m) => m.default);

/** Every page's model, fetched only when its page opens. */
export const MODELS = {
  suite: () => import("../plateSoftware").then((m): Maker => () => ({ ...m.softwarePlate(), tall: 0.95 })),
  sites: () => import("../plateWebsites").then((m): Maker => () => ({ ...m.websitesPlate(), tall: 0.95, yaw: -0.42, pitch: 0.68 })),
  "3d": () =>
    import("../plate3d").then((m): Maker => () => {
      const plate = m.threeDPlate();
      plate.loadSamples(async () => {});
      return { ...plate, tall: 1.4 };
    }),
  assist: from(() => import("./assist")),
  care: from(() => import("./care")),
  bookings: from(() => import("./bookings")),
  dispatch: from(() => import("./dispatch")),
  fleet: from(() => import("./fleet")),
  rosters: from(() => import("./rosters")),
  reports: from(() => import("./reports")),
  charities: from(() => import("./charities")),
  transport: from(() => import("./transport")),
  "field-service": from(() => import("./field-service")),
  schools: from(() => import("./schools")),
  grants: from(() => import("./grants")),
  custom: from(() => import("./custom")),
  renovation: from(() => import("./renovation")),
  spreadsheet: from(() => import("./spreadsheet")),
  invoice: from(() => import("./invoice")),
  lock: from(() => import("./lock")),
  letter: from(() => import("./letter")),
  words: from(() => import("./words")),
  demos: from(() => import("./demos")),
};

export type ModelName = keyof typeof MODELS;
