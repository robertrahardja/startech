import { useEffect, useState } from "react";
import { useI18n } from "../../i18n";
import { isVideoLive, PAGE_VIDEOS, type PageVideo, videoIdFor, wideIdFor, youtubeEmbedUrl, youtubeLongUrl, youtubeWatchUrl } from "../../data/videos";
import { NoProductLinks, ProductText } from "./ProductText";
import { Reveal, Section, SectionHead } from "./ui";

/**
 * The page's short video, beside a heading. Nothing is loaded from YouTube
 * until the visitor presses play, and the section appears only once the video
 * is public (data/videos.ts), so a page never shows an unavailable video.
 */
export function VideoSection({ video: which, id = "video" }: { video: string | PageVideo; id?: string }) {
  const video = typeof which === "string" ? PAGE_VIDEOS[which] : which;
  const { locale } = useI18n();
  // The time is read in the browser, so the saved page and a visitor's first
  // paint agree; the section appears right after.
  const [live, setLive] = useState(false);
  useEffect(() => {
    // On the local dev server, show videos before their release time for review.
    if (video) setLive(import.meta.env.DEV || isVideoLive(video));
  }, [video]);
  if (!video || !live) return null;
  const youtubeId = videoIdFor(video, locale);
  const wideId = wideIdFor(video, locale);
  if (wideId) return <WideLayout id={id} video={video} youtubeId={youtubeId} wideId={wideId} />;

  return (
    <Section id={id}>
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1fr)_300px] md:gap-16">
        <div className="min-w-0">
          <SectionHead label="Video" title={video.heading} sub={video.blurb} />
          <Reveal className="mt-6">
            <a
              href={youtubeWatchUrl(youtubeId)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center text-[14px] text-st-blue-light underline-offset-4 hover:underline"
            >
              Also on YouTube
            </a>
          </Reveal>
        </div>
        <Reveal className="mx-auto w-full max-w-[280px] sm:max-w-[300px] md:mx-0">
          <Player title={video.title} youtubeId={youtubeId} poster={video.poster} label={video.label} />
        </Reveal>
      </div>
    </Section>
  );
}

/**
 * A video with a 16:9 version: heading centred above a wide player on
 * desktop; phones get the 9:16 player under the heading. Only the visible
 * player can be pressed, and neither loads anything until it is.
 */
function WideLayout({ id, video, youtubeId, wideId }: { id: string; video: PageVideo; youtubeId: string; wideId: string }) {
  return (
    <Section id={id}>
      <div className="mx-auto max-w-3xl text-center [&>div>div:first-child]:justify-center">
        <SectionHead label="Video" title={video.heading} sub={video.blurb} />
      </div>
      <Reveal className="mx-auto mt-10 hidden w-full max-w-4xl md:block">
        <Player title={video.title} youtubeId={wideId} poster={video.wide?.poster} label={video.label} wide />
      </Reveal>
      <Reveal className="mx-auto mt-8 w-full max-w-[300px] md:hidden">
        <Player title={video.title} youtubeId={youtubeId} poster={video.poster} label={video.label} />
      </Reveal>
      <Reveal className="mt-6 text-center">
        <a
          href={youtubeLongUrl(wideId)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center text-[14px] text-st-blue-light underline-offset-4 hover:underline"
        >
          Also on YouTube
        </a>
      </Reveal>
    </Section>
  );
}

function Player({ title, youtubeId, poster, label = "Preview video", wide = false }: { title: string; youtubeId: string; poster?: string; label?: string; wide?: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={`relative ${wide ? "aspect-video" : "aspect-[9/16]"} w-full overflow-hidden rounded-2xl border border-st-border bg-black`}>
      {playing ? (
        <iframe
          src={youtubeEmbedUrl(youtubeId)}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play the video: ${title}`}
          className={`card group absolute inset-0 flex h-full w-full cursor-pointer flex-col items-center rounded-2xl p-6 text-center ${poster ? "justify-end gap-5 pb-8" : "justify-between"}`}
        >
          {poster && (
            <img src={poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
          )}
          <NoProductLinks>
            <span hidden={Boolean(poster)} className="product-calm relative text-[11px] font-medium tracking-[0.2em] uppercase text-st-text-muted">
              {label}
            </span>
            <span className="hero-btn-primary relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full text-white transition-transform duration-300 group-hover:scale-105">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="relative z-10 ml-1 h-6 w-6 fill-current">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className={`relative text-[13px] leading-[1.5] ${poster ? "text-white/85" : "text-st-text-muted"}`}>
              <ProductText>{title}</ProductText>
            </span>
          </NoProductLinks>
        </button>
      )}
    </div>
  );
}
