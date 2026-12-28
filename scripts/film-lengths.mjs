// Running time of every voiced film, read from the files themselves, for the
// FILM_LENGTHS table in src/data/film.ts. test/suite-videos.test.mjs uses the
// same reader to check that table, so a re-rendered film can't keep an old time.
//
//   node scripts/film-lengths.mjs     prints the table to paste into film.ts
import { closeSync, openSync, readdirSync, readSync, statSync } from "node:fs";

/** Reads `length` bytes at `position` (negative: from the end). */
function readAt(fd, size, position, length) {
  const start = Math.max(0, position < 0 ? size + position : position);
  const buf = Buffer.alloc(Math.min(length, size - start));
  readSync(fd, buf, 0, buf.length, start);
  return buf;
}

/** Seconds in an MP4, from its movie header (mvhd), at the front or the end. */
export function mp4Seconds(path) {
  const fd = openSync(path, "r");
  try {
    const size = statSync(path).size;
    for (const [position, length] of [[0, 1 << 16], [-(1 << 20), 1 << 20]]) {
      const buf = readAt(fd, size, position, length);
      const i = buf.indexOf("mvhd");
      if (i < 0) continue;
      const v1 = buf[i + 4] === 1;
      const scale = buf.readUInt32BE(i + (v1 ? 24 : 16));
      const units = v1 ? Number(buf.readBigUInt64BE(i + 28)) : buf.readUInt32BE(i + 20);
      return units / scale;
    }
    throw new Error(`${path}: no movie header`);
  } finally {
    closeSync(fd);
  }
}

/** 64.9 → "1:04": rounded down, as the play buttons show it. */
export const mmss = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = "public/videos";
  const table = {};
  for (const dir of readdirSync(root).sort()) {
    // A landscape-only film (film.ts landscapeOnly) has no tall version.
    const files = readdirSync(`${root}/${dir}`);
    const kind = files.some((f) => f.endsWith("-tall.mp4")) ? "-tall.mp4" : "-wide.mp4";
    const times = files.filter((f) => f.endsWith(kind)).map((f) => [f.slice(0, -kind.length), mmss(mp4Seconds(`${root}/${dir}/${f}`))]);
    table[`/videos/${dir}`] = Object.fromEntries(times.sort(([a], [b]) => (a === "en" ? -1 : b === "en" ? 1 : 0)));
  }
  const key = (k) => (/^[a-z]+$/.test(k) ? k : JSON.stringify(k));
  const row = (times) => Object.entries(times).map(([k, v]) => `${key(k)}: "${v}"`).join(", ");
  console.log(`{\n${Object.entries(table).map(([dir, times]) => `  "${dir}": { ${row(times)} },`).join("\n")}\n}`);
}
