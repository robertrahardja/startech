import { useEffect, useState } from "react";
import { isVideoLive, PAGE_VIDEOS, youtubeEmbedUrl, youtubeWatchUrl } from "../../data/videos";
import { NoProductLinks, ProductText } from "./ProductText";
import { Reveal, Section, SectionHead } from "./ui";

/**
 * The page's short video, beside a heading. Nothing is loaded from YouTube
 * until the visitor presses play, and the section appears only once the video
 * is public (data/videos.ts), so a page never shows an unavailable video.
 */
export function VideoSection({ video: key, id = "video" }: { video: string; id?: string }) {
  const video = PAGE_VIDEOS[key];
  // The time is read in the browser, so the saved page and a visitor's first
  // paint agree; the section appears right after.
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (video) setLive(isVideoLive(video));
  }, [video]);
  if (!video || !live) return null;

  return (
    <Section id={id}>
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1fr)_300px] md:gap-16">
        <div className="min-w-0">
          <SectionHead label="Video" title={video.heading} sub={video.blurb} />
          <Reveal className="mt-6">
            <a
              href={youtubeWatchUrl(video.youtubeId)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center text-[14px] text-st-blue-light underline-offset-4 hover:underline"
            >
              Also on YouTube
            </a>
          </Reveal>
        </div>
        <Reveal className="mx-auto w-full max-w-[280px] sm:max-w-[300px] md:mx-0">
          <Player title={video.title} youtubeId={video.youtubeId} />
        </Reveal>
      </div>
    </Section>
  );
}

function Player({ title, youtubeId }: { title: string; youtubeId: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-st-border bg-black">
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
          className="card group absolute inset-0 flex h-full w-full cursor-pointer flex-col items-center justify-between rounded-2xl p-6 text-center"
        >
          <NoProductLinks>
            <span className="product-calm text-[11px] font-medium tracking-[0.2em] uppercase text-st-text-muted">
              Preview video
            </span>
            <span className="hero-btn-primary relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full text-white transition-transform duration-300 group-hover:scale-105">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="relative z-10 ml-1 h-6 w-6 fill-current">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className="text-[13px] leading-[1.5] text-st-text-muted">
              <ProductText>{title}</ProductText>
            </span>
          </NoProductLinks>
        </button>
      )}
    </div>
  );
}
