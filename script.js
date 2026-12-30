// Draws topographic-style contour lines into the SVG layers.
(function () {
  var NS = "http://www.w3.org/2000/svg";

  // One closed, wobbly ring around (cx, cy) with radius r and phase ph.
  function ring(cx, cy, r, ph) {
    var d = "";
    for (var a = 0; a <= 6.4; a += 0.1) {
      var k = 1 + 0.14 * Math.sin(3 * a + ph) + 0.09 * Math.sin(5 * a + ph * 1.7) + 0.05 * Math.sin(8 * a + ph * 0.6);
      var x = cx + r * k * Math.cos(a);
      var y = cy + r * k * 0.78 * Math.sin(a);
      d += (a ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d + "Z";
  }

  // centers: [cx, cy, phase, startRadius, endRadius, step]
  function draw(id, centers) {
    var svg = document.getElementById(id);
    if (!svg) return;
    centers.forEach(function (c) {
      for (var r = c[3]; r < c[4]; r += c[5]) {
        var p = document.createElementNS(NS, "path");
        p.setAttribute("d", ring(c[0], c[1], r, c[2] + r * 0.004));
        svg.appendChild(p);
      }
    });
  }

  // Hero background
  draw("c1", [
    [420, 380, 0, 30, 420, 26],
    [1250, 300, 2, 30, 360, 24],
    [820, 620, 4, 30, 260, 26]
  ]);

  // Content background (tall layer)
  draw("c3", [
    [400, 500, 1, 30, 380, 26],
    [1300, 1100, 3, 30, 420, 26],
    [500, 1800, 5, 30, 360, 24],
    [1200, 2500, 7, 30, 400, 26],
    [450, 2900, 9, 30, 300, 26]
  ]);
})();

// Slide-up reveal as sections scroll into view (skipped if the visitor prefers reduced motion).
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("js");
  var els = document.querySelectorAll("main h2, main .wrap > p, .skills > div, .proj, .list > div, .mail, .links");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  els.forEach(function (el) {
    var n = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty("--d", Math.min(n, 4) * 80 + "ms");
    el.classList.add("reveal");
    io.observe(el);
  });
})();

// Back-to-top button: appears after scrolling past the hero, scrolls smoothly to the top.
(function () {
  var btn = document.getElementById("toTop");
  if (!btn) return;
  function check() { btn.classList.toggle("show", window.scrollY > window.innerHeight * 0.6); }
  window.addEventListener("scroll", check, { passive: true });
  btn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  check();
})();

// Loading screen: counter and progress bar, then an acid wipe that lifts to reveal the page.
(function () {
  var root = document.documentElement, L = document.getElementById("loader");
  if (!L || !root.classList.contains("is-loading")) return;
  var num = document.getElementById("ldNum"), fill = document.getElementById("ldFill"), st = document.getElementById("ldStatus");
  // [milliseconds, percent] checkpoints; the counter eases between them with a few stalls.
  var stops = [[0, 0], [500, 22], [900, 38], [1500, 64], [1900, 71], [2500, 96], [2900, 100]];
  var msgs = [[0, "Loading assets"], [30, "Compiling shaders"], [60, "Syncing projects"], [90, "Almost ready"], [100, "Ready"]];
  var loaded = document.readyState === "complete", animDone = false, finished = false, start = null;
  window.addEventListener("load", function () { loaded = true; tryFinish(); });
  window.scrollTo(0, 0);

  function val(t) {
    for (var i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) { var a = stops[i - 1], b = stops[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
    }
    return 100;
  }
  function frame(ts) {
    if (start === null) start = ts;
    var v = Math.round(val(ts - start));
    num.textContent = v;
    fill.style.transform = "scaleX(" + v / 100 + ")";
    for (var i = msgs.length - 1; i >= 0; i--) { if (v >= msgs[i][0]) { st.textContent = msgs[i][1]; break; } }
    if (v < 100) requestAnimationFrame(frame); else { animDone = true; tryFinish(); }
  }
  requestAnimationFrame(frame);

  function tryFinish() {
    if (!animDone || !loaded || finished) return;
    finished = true;
    L.classList.add("cover");                       // acid panel rises and covers the screen
    setTimeout(function () {                        // then lifts away, revealing the page
      root.classList.add("go");
      L.classList.add("out");
      window.scrollTo(0, 0);
    }, 900);
    setTimeout(function () { root.classList.remove("is-loading"); }, 1800);
  }
  // Safety net: never leave a visitor stuck on the loader.
  setTimeout(function () { if (!finished) { animDone = loaded = true; tryFinish(); } }, 7000);
})();

// Light/dark theme toggle. Dark is the default; the visitor's choice is remembered in their browser.
(function () {
  var root = document.documentElement, btn = document.getElementById("themeToggle");
  if (!btn) return;
  function isLight() { return root.getAttribute("data-theme") === "light"; }
  function sync() { btn.setAttribute("aria-label", isLight() ? "Switch to dark mode" : "Switch to light mode"); }
  btn.addEventListener("click", function () {
    var next = isLight() ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    sync();
  });
  sync();
})();
