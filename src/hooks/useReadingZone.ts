import { useEffect, useRef, useState } from "react";

/**
 * True once the element has come up into the reading zone: the top 70% of
 * the screen, clear of the bottom edge and the sticky booking bar. Drives
 * the key-phrase shine and the steps line, so they play where a reader is
 * looking rather than as the element peeks in at the bottom.
 *
 * Unlike useInView there is no time-out fallback, on purpose: what this
 * drives is decoration, and the element reads in full without it. A
 * fallback would only play the effect off screen.
 *
 * `threshold` 1 (the default) waits for the whole element, right for a
 * phrase; a tall list passes 0 so it starts as its top line arrives.
 */
export function useReadingZone<T extends Element>(threshold = 1): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (lit || !element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLit(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -30% 0px", threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [lit, threshold]);

  return [ref, lit];
}
