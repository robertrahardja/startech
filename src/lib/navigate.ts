/** Moves to a section once it is on the page. A page is fetched when first
 *  opened, so its sections can take a moment; things above the section may
 *  still appear in its first frames, so it is put right twice more. */
function arriveAt(hash: string) {
  const path = window.location.pathname;
  const until = performance.now() + 5000;
  let found = 0;
  const look = () => {
    if (window.location.pathname !== path) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) {
      // pushState alone does not make it the page's :target.
      if (!found) window.location.replace(hash);
      target.scrollIntoView({ behavior: "instant" });
      found++;
    }
    if (found < 3 && performance.now() < until) requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}

/**
 * Goes to a page of this site, or a section of one, without loading the site
 * again (lib/router listens). `href` already carries the visitor's language.
 */
export function navigate(href: string) {
  const url = new URL(href, window.location.href);
  if (url.pathname === window.location.pathname) {
    if (!url.hash) window.scrollTo({ top: 0 });
    // The browser scrolls there (smoothly, unless motion is reduced) and the
    // back button returns; the same hash again would not move, so scroll.
    else if (window.location.hash === url.hash) document.getElementById(url.hash.slice(1))?.scrollIntoView();
    else window.location.hash = url.hash;
    return;
  }
  window.history.pushState({}, "", href);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo({ top: 0, behavior: "instant" });
  if (url.hash) arriveAt(url.hash);
}
