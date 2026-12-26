/**
 * The light theme's sky: soft fields of the logo's blue, violet and pink
 * drifting behind a hero, under a fine print grain. Hidden in the dark
 * theme, where the hero's own glow does this job. Decoration only.
 *
 * "hero" is the homepage's full mesh; "intro" a quieter one for the
 * opening of the other pages. With a mouse, the fields lean toward the
 * pointer and a soft light follows it (src/lib/pointerLight.ts).
 */
export default function LightMesh({ variant = "hero" }: { variant?: "hero" | "intro" }) {
  return (
    <div className={`light-mesh light-mesh--${variant}`} aria-hidden="true" data-sky="">
      <span className="light-mesh__blob light-mesh__blob--blue" />
      <span className="light-mesh__blob light-mesh__blob--violet" />
      <span className="light-mesh__blob light-mesh__blob--pink" />
      {variant === "hero" && <span className="light-mesh__blob light-mesh__blob--sky" />}
      <span className="light-mesh__glow" />
    </div>
  );
}
