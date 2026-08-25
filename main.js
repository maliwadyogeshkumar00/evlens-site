/* EV Lens — interactions & premium motion, no dependencies */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme (persisted, degrades gracefully) ---------- */
  function storedTheme() { try { return localStorage.getItem("evlens-theme"); } catch (e) { return null; } }
  function applyTheme(t) { if (t === "light" || t === "dark") root.setAttribute("data-theme", t); else root.removeAttribute("data-theme"); }
  applyTheme(storedTheme());
  function currentResolved() {
    var t = root.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  document.addEventListener("click", function (e) {
    var toggle = e.target.closest("[data-theme-toggle]");
    if (toggle) {
      var next = currentResolved() === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("evlens-theme", next); } catch (err) {}
      return;
    }
    var burger = e.target.closest("[data-menu-toggle]");
    if (burger) {
      var nav = document.getElementById("primary-nav");
      if (nav) {
        var open = nav.classList.toggle("open");
        burger.setAttribute("aria-expanded", open ? "true" : "false");
      }
    }
  });

  /* ---------- Footer year ---------- */
  var now = new Date().getFullYear();
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = now; });

  /* ---------- Header scroll state + scroll progress bar ---------- */
  var header = document.querySelector(".site-header");
  var bar = document.querySelector(".scroll-progress");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("scrolled", y > 8);
      if (bar && !reduce) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (h > 0 ? Math.min(y / h, 1) : 0) + ")";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (reduce) return; /* everything below is movement — honor the preference */

  /* ---------- Scroll reveals (opt-in; content stays visible if this never runs) ---------- */
  root.classList.add("motion");
  var targets = document.querySelectorAll(
    "main .section-head, main .card, main .stat, main .tier, main .badges .pt, " +
    "main .specs .row, main .cta-band, main .split > div"
  );
  targets.forEach(function (el) {
    el.classList.add("reveal");
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains("reveal"); });
    var idx = sibs.indexOf(el);
    if (idx > 0) el.style.setProperty("--rd", Math.min(idx, 6) * 70 + "ms");
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Animated stat counters ---------- */
  function countUp(el) {
    var raw = el.textContent.trim();
    var m = raw.match(/^(\d+)(\+?)$/);
    if (!m) return;
    var target = parseInt(m[1], 10), suffix = m[2], start = null, dur = 1100;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3); /* ease-out cubic */
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var nums = document.querySelectorAll(".stat .n");
  if (nums.length && "IntersectionObserver" in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); io2.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io2.observe(el); });
  }

  /* ---------- Hero mouse-tracked spotlight (pointer devices) ---------- */
  var hero = document.querySelector(".hero");
  var glow = hero && hero.querySelector(".hero-glow");
  if (hero && glow && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var gx = 0, gy = 0, gtick = false;
    hero.addEventListener("pointermove", function (e) {
      gx = e.clientX; gy = e.clientY + (window.scrollY || 0) - hero.offsetTop;
      hero.classList.add("spot");
      if (gtick) return; gtick = true;
      requestAnimationFrame(function () {
        glow.style.transform = "translate3d(" + gx + "px," + gy + "px,0) translate(-50%,-50%)";
        gtick = false;
      });
    });
    hero.addEventListener("pointerleave", function () { hero.classList.remove("spot"); });
  }

  /* ---------- Active-section highlight in doc TOC ---------- */
  var links = document.querySelectorAll(".toc a[href^='#']");
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { var id = a.getAttribute("href").slice(1); var s = document.getElementById(id); if (s) map[id] = a; });
    var io3 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.style.color = ""; a.style.borderLeftColor = "transparent"; a.style.background = ""; });
          var a = map[en.target.id];
          if (a) { a.style.color = "var(--ink)"; a.style.borderLeftColor = "var(--aqua)"; a.style.background = "var(--surface-2)"; }
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io3.observe(s); });
  }
})();
