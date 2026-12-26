/**
 * Everything outside /api/ that the Singpass and unsubscribe routes do not
 * answer: the static assets from the ASSETS binding, with SECURITY_HEADERS,
 * a long cache for fonts, and the locale markup on the HTML shell.
 */

import type { Env } from "./env";
import { withLocaleMarkup } from "./locale-markup";
import { SECURITY_HEADERS } from "./security";

export async function serveAsset(request: Request, env: Env, url: URL): Promise<Response> {
  const assetResponse = await env.ASSETS.fetch(request);
  const headers = new Headers(assetResponse.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  // The 3D demos (public/demos/) are shown inside our own pages in an
  // iframe, so they may be framed by this site only.
  if (url.pathname.startsWith("/demos/")) {
    headers.set("X-Frame-Options", "SAMEORIGIN");
    headers.set(
      "Content-Security-Policy",
      (headers.get("Content-Security-Policy") ?? "").replace("frame-ancestors 'none'", "frame-ancestors 'self'"),
    );
  }
  // Font filenames are not content-hashed the way the bundle's are, so
  // they need an explicit long cache. They only change when the typeface
  // itself is replaced, at which point the filename changes too.
  if (url.pathname.startsWith("/fonts/")) {
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  }

  const type = headers.get("content-type") ?? "";
  if (/^(video|audio)\//.test(type)) {
    return withByteRange(request, assetResponse, headers);
  }

  const asset = new Response(assetResponse.body, {
    status: assetResponse.status,
    statusText: assetResponse.statusText,
    headers,
  });

  // Only the HTML shell carries locale markup; hashed JS, CSS and images
  // are returned untouched.
  if (asset.ok && type.includes("text/html")) {
    return withLocaleMarkup(asset, url.pathname);
  }
  return asset;
}

/**
 * The films (public/videos/) answered in byte ranges. Safari and iOS play a
 * video only when the server answers "Range: bytes=0-1" with 206 Partial
 * Content, and seeking anywhere uses ranges too; the ASSETS binding returns
 * the whole file with 200 (found 26 Dec 2026). One range per request, as
 * browsers ask for media; anything else gets the whole file.
 */
export async function withByteRange(request: Request, response: Response, headers: Headers): Promise<Response> {
  headers.set("Accept-Ranges", "bytes");
  const wanted = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get("Range") ?? "").trim());
  if (request.method !== "GET" || response.status !== 200 || !wanted || (!wanted[1] && !wanted[2])) {
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }
  const body = await response.arrayBuffer();
  const size = body.byteLength;
  let start: number;
  let end: number;
  if (!wanted[1]) {
    // "bytes=-500": the last 500 bytes
    start = Math.max(0, size - Number(wanted[2]));
    end = size - 1;
  } else {
    start = Number(wanted[1]);
    end = wanted[2] ? Math.min(Number(wanted[2]), size - 1) : size - 1;
  }
  if (start >= size || start > end) {
    headers.set("Content-Range", `bytes */${size}`);
    headers.delete("Content-Length");
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(body.slice(start, end + 1), { status: 206, headers });
}
