/* The 3D viewers follow the website's theme: the page they are framed in
   first, then the visitor's saved choice, then the device setting. Safari
   answers prefers-color-scheme inside an iframe with the system setting, not
   the page's, so the parent page is read directly (same origin). Sets
   data-theme on this document's <html>, and keeps it in step when the
   visitor switches theme while the viewer is open. */
(function () {
  var d = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: light)");
  function read() {
    try {
      var t = window.parent !== window && window.parent.document.documentElement.getAttribute("data-theme");
      if (t === "light" || t === "dark") return t;
    } catch (e) {}
    try {
      var p = localStorage.getItem("st-theme");
      if (p === "light" || p === "dark") return p;
    } catch (e) {}
    return media.matches ? "light" : "dark";
  }
  function sync() {
    var t = read();
    if (d.getAttribute("data-theme") !== t) d.setAttribute("data-theme", t);
  }
  sync();
  try {
    if (window.parent !== window)
      new MutationObserver(sync).observe(window.parent.document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  } catch (e) {}
  window.addEventListener("storage", sync);
  media.addEventListener("change", sync);
})();
