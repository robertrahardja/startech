/**
 * The short videos on the website: one per StarTech Suite page, plus the two
 * grant pages. Robert approved them on 30 Nov 2026; each is published on
 * YouTube (Shorts) at 9:00 SGT on its own day, 1 to 11 Dec 2026, and shows
 * on its page only once it is public (`showFrom` is half an hour later).
 * Records: startech_marketing gtm/channels/video/shorts/youtube-schedule.json.
 */

export interface PageVideo {
  youtubeId: string;
  /** The same video voiced in another site language, by locale code. */
  byLocale?: Partial<Record<string, string>>;
  /** A 16:9 version for wider screens (desktop); phones keep the 9:16 one. */
  wide?: { youtubeId: string; byLocale?: Partial<Record<string, string>>; poster?: string };
  /** A still from the video shown behind the play button (path under public/). */
  poster?: string;
  /** Small label above the play button; default "Preview video". */
  label?: string;
  /** The YouTube title. */
  title: string;
  /** The heading beside the player. */
  heading: string;
  /** One or two plain sentences under the heading. */
  blurb: string;
  /** From this moment the video is public and the page shows it (ISO, with the +08:00 offset). */
  showFrom: string;
}

const SHORT_NOTE = "A short video with captions. The screens shown are previews.";

export const PAGE_VIDEOS: Record<string, PageVideo> = {
  suite: {
    youtubeId: "DC-X1gQ7vQM",
    title: "One system for bookings, jobs and records | StarTech Suite",
    heading: "StarTech Suite in about a minute",
    blurb: `One system for bookings, jobs and records, shaped to how you work. ${SHORT_NOTE}`,
    showFrom: "2026-12-01T09:30:00+08:00",
  },
  grants: {
    youtubeId: "zuzVe6qs_1Q",
    title: "The EDGE grant: up to half of one system for your business",
    heading: "The EDGE grant, explained",
    blurb: "How the grant can pay up to half of one system, and why you apply before anything starts.",
    showFrom: "2026-12-02T09:30:00+08:00",
  },
  charities: {
    youtubeId: "vXgpHGHAgGI",
    title: "Grants for charities and social service agencies",
    heading: "Grants for charities, explained",
    blurb: "What the charity grants pay, who can apply, and the date the fund closes.",
    showFrom: "2026-12-03T09:30:00+08:00",
  },
  assist: {
    youtubeId: "AwU-WPnpJJ0",
    title: "StarTech Assist: first drafts and answers from your own files",
    heading: "StarTech Assist in about a minute",
    blurb: `First drafts and answers from your own files, with the source. ${SHORT_NOTE}`,
    showFrom: "2026-12-04T09:30:00+08:00",
  },
  care: {
    youtubeId: "Vx-P0iEtTHM",
    title: "StarTech Care: every client's records in one place",
    heading: "StarTech Care in about a minute",
    blurb: `Case notes, care plans and caseload in one place. ${SHORT_NOTE}`,
    showFrom: "2026-12-05T09:30:00+08:00",
  },
  bookings: {
    youtubeId: "p0lzwPbCbPA",
    title: "StarTech Bookings: sign-ups, reminders and QR check-in",
    heading: "StarTech Bookings in about a minute",
    blurb: `Sign-ups, reminders and QR check-in, with attendance recorded for you. ${SHORT_NOTE}`,
    showFrom: "2026-12-06T09:30:00+08:00",
  },
  dispatch: {
    youtubeId: "OfZfu2ruU38",
    title: "StarTech Dispatch: every job on one board, and on your workers' phones",
    heading: "StarTech Dispatch in about a minute",
    blurb: `Every job on one board and on your workers' phones, from booking to invoice. ${SHORT_NOTE}`,
    showFrom: "2026-12-07T09:30:00+08:00",
  },
  fleet: {
    youtubeId: "fuzaZmGJFPE",
    title: "StarTech Fleet: vehicles and drivers, ready before anything expires",
    heading: "StarTech Fleet in about a minute",
    blurb: `Alerts before a licence or road tax expires, and expired drivers cannot be assigned. ${SHORT_NOTE}`,
    showFrom: "2026-12-08T09:30:00+08:00",
  },
  rosters: {
    youtubeId: "5PJ8J4NapWI",
    title: "StarTech Rosters: fair rosters and relief cover, planned to your rules",
    heading: "StarTech Rosters in about a minute",
    blurb: `Fair rosters and relief cover, planned to your rules. ${SHORT_NOTE}`,
    showFrom: "2026-12-09T09:30:00+08:00",
  },
  reports: {
    youtubeId: "bG5idKvDVMc",
    title: "StarTech Reports: your numbers on one screen",
    heading: "StarTech Reports in about a minute",
    blurb: `Board and funder numbers on one screen. ${SHORT_NOTE}`,
    showFrom: "2026-12-10T09:30:00+08:00",
  },
  sites: {
    youtubeId: "vnCmV58mzVE",
    title: "StarTech Sites: a clear, fast website that works on every phone",
    heading: "StarTech Sites in about a minute",
    blurb: `A clear, fast website that works on every phone. ${SHORT_NOTE}`,
    showFrom: "2026-12-11T09:30:00+08:00",
  },
};

/**
 * The home page's one-minute "About StarTech" video (a00-about), approved by
 * Robert on 25 Dec 2026, published on YouTube Mon 28 Dec 2026 at 9:00 SGT.
 * Kept out of PAGE_VIDEOS, which is the 1-11 Dec Suite series.
 * TODO before merge: real YouTube ids (English and the 6 voiced versions).
 */
export const HOME_VIDEO: PageVideo = {
  youtubeId: "XXXXXXXXXXX",
  byLocale: {},
  poster: "/videos/a00-about-poster.webp",
  wide: { youtubeId: "YYYYYYYYYYY", byLocale: {}, poster: "/videos/a00-about-wide-poster.webp" },
  title: "StarTech Innovation: custom software, built around how you work",
  heading: "StarTech in one minute",
  blurb:
    "Custom software designed around your processes, built faster with proven modules, for organisations of every size. A short video with captions.",
  showFrom: "2026-12-28T09:30:00+08:00",
};

/** The YouTube id to show for a site language, falling back to English. */
export function videoIdFor(video: PageVideo, locale: string): string {
  return video.byLocale?.[locale] ?? video.youtubeId;
}

/** The 16:9 YouTube id for a site language, falling back to English. */
export function wideIdFor(video: PageVideo, locale: string): string | undefined {
  if (!video.wide) return undefined;
  return video.wide.byLocale?.[locale] ?? video.wide.youtubeId;
}

/** True once the video is public, so the page may show it. */
export function isVideoLive(video: PageVideo, now: Date = new Date()): boolean {
  return now.getTime() >= Date.parse(video.showFrom);
}

export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1&cc_load_policy=1`;
}

export function youtubeLongUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

export function youtubeWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/shorts/${youtubeId}`;
}
