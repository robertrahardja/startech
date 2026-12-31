import { useEffect, useRef, useState } from "react";
import { css, looks, type Turn } from "../../home3d/turn";
import { useTr } from "../../i18n/suiteText";
import type { CardScene } from "../../home3d/card";
import { moveCard, type CardMotion } from "./cardMotion";

const EDGE = [-3, -2, -1, 0, 1, 2, 3];

/**
 * Robert's business card, to pick up, turn and spin: the printed card's front
 * (logo, white line, name, "Business.Finance.Tech") and the blue wave on its
 * back. The printed card is final, so follow it here and don't redesign it.
 * The details are the ones the site already shows: the general email address
 * and "Singapore" in place of his own address and the street.
 *
 * The solid one (home3d/card.ts) loads when the footer comes near. Until then,
 * and where 3D can't run, a flat one in plain CSS (business-card.css) takes
 * its place; its words are also what a screen reader reads. In English in
 * every language, like the printed one.
 */
export default function BusinessCard() {
  const tr = useTr();
  const [solid, setSolid] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const motion = useRef<CardMotion | null>(null);

  useEffect(() => {
    const hold = box.current!;
    let scene: CardScene | undefined;
    let gone = false;

    const draw = (turn: Turn) => {
      const { x, y, z } = looks(turn);
      hold.parentElement!.style.setProperty("--facing", Math.hypot(z, y * 0.4).toFixed(3));
      if (scene) {
        scene.draw(turn);
        return;
      }
      card.current!.style.transform = css(turn);
      const light = Math.max(-1, Math.min(1, x * (z < 0 ? -1 : 1) * 1.7));
      hold.style.setProperty("--light", light.toFixed(3));
      hold.style.setProperty("--light-y", Math.max(-1, Math.min(1, y * 3)).toFixed(3));
    };
    const moves = moveCard(hold, draw, (up) => {
      front.current!.ariaHidden = String(!up);
      back.current!.ariaHidden = String(up);
    });
    motion.current = moves;

    const flat = () => {
      scene = undefined;
      setSolid(false);
      if (!gone) moves.redraw();
    };
    const load = async () => {
      try {
        const { startCard } = await import("../../home3d/card");
        const made = await startCard(canvas.current!, hold, flat);
        if (gone) {
          made.stop();
          return;
        }
        scene = made;
        moves.redraw();
        setSolid(true);
      } catch {
        flat();
      }
    };
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void load();
      },
      { rootMargin: "900px" },
    );
    if (!connection?.saveData) near.observe(hold);
    const sizes = new ResizeObserver(() => {
      if (!scene) return;
      scene.resize();
      moves.redraw();
    });
    sizes.observe(hold);
    return () => {
      gone = true;
      near.disconnect();
      sizes.disconnect();
      moves.stop();
      scene?.stop();
    };
  }, []);

  return (
    <div className="bizcard" data-solid={solid || undefined}>
      <div className="bizcard-hold" ref={box}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="bizcard-card" ref={card}>
          {EDGE.map((z) => (
            <i key={z} className="bizcard-edge" style={{ transform: `translateZ(${z}px)` }} />
          ))}
          <div className="bizcard-side bizcard-front">
            <i className="bizcard-glow" />
            <i className="bizcard-shine" />
          </div>
          <div className="bizcard-ink" ref={front} lang="en" translate="no">
            <div className="bizcard-logo">
              <i className="bizcard-foil" />
              <p>
                STARTECH<small>INNOVATION</small>
              </p>
            </div>
            <i className="bizcard-line" />
            <p className="bizcard-name">
              Robert Rahardja<small>Managing Director</small>
            </p>
            <p className="bizcard-slogan">Business.Finance.Tech</p>
            <p className="bizcard-reach">
              <span>+65 9069 3236</span>
              info@startech-innovation.com
              <br />
              Singapore
            </p>
          </div>
          <div className="bizcard-side bizcard-back" ref={back} aria-hidden="true">
            <i className="bizcard-wave" />
            <i className="bizcard-glint" />
            <i className="bizcard-shine" />
          </div>
        </div>
      </div>
      <i className="bizcard-floor" />
      <button type="button" className="bizcard-turn" onClick={() => motion.current?.flip()}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 12c0 2.2-3.6 4-8 4s-8-1.8-8-4 3.6-4 8-4c2.6 0 4.9.6 6.4 1.6M18.8 6.2v3.6h-3.6" />
        </svg>
        {tr("Turn the card")}
      </button>
    </div>
  );
}
