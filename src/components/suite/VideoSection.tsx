import { useEffect, useState } from "react";
import { filmSources } from "../../data/film";
import { isVideoLive } from "../../data/videos";
import { useI18n } from "../../i18n";
import { useSuite, useTr } from "../../i18n/suiteText";
import { WatchButton } from "./FilmButton";
import { Reveal, Section, SectionHead } from "./ui";

/**
 * The page's short film: heading and a line of text, and a play button that
 * opens the film in the pop-up player (FilmButton.tsx), sized to the screen
 * and played from the site. Shown only once the film's release time has
 * passed (data/videos.ts), as before.
 */
export function VideoSection({ video: key, id = "video" }: { video: string; id?: string }) {
  const { PAGE_VIDEOS, PAGE_FILMS } = useSuite();
  const tr = useTr();
  const { locale } = useI18n();
  const video = PAGE_VIDEOS[key];
  const film = PAGE_FILMS[key];
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (video) setLive(isVideoLive(video));
  }, [video]);
  if (!video || !film || !live) return null;

  return (
    <Section id={id}>
      <div className="film-band grid grid-cols-1 items-center gap-8 rounded-2xl border border-st-border p-7 sm:p-10 md:grid-cols-[minmax(0,1fr)_auto] md:gap-14">
        <SectionHead label={tr("Video")} title={video.heading} sub={video.blurb} />
        <Reveal>
          <WatchButton film={film} label={tr("Watch the video")} sub={`${film.title} · ${filmSources(film, locale).length}`} large />
        </Reveal>
      </div>
    </Section>
  );
}
