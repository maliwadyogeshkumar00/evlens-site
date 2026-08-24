/* EV Lens site — light interactions, no dependencies */
(function () {
  "use strict";

  // --- Theme toggle (persisted, degrades gracefully) ---
  var root = document.documentElement;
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

  // --- Current year in footer ---
  var y = document.querySelectorAll("[data-year]");
  var now = new Date().getFullYear();
  y.forEach(function (el) { el.textContent = now; });

  // --- Active section highlight in doc TOC ---
  var links = document.querySelectorAll(".toc a[href^='#']");
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      var sec = document.getElementById(id);
      if (sec) map[id] = a;
    });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.style.color = ""; a.style.borderLeftColor = "transparent"; a.style.background = ""; });
          var a = map[en.target.id];
          if (a) { a.style.color = "var(--ink)"; a.style.borderLeftColor = "var(--aqua)"; a.style.background = "var(--surface-2)"; }
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) obs.observe(s); });
  }
})();
