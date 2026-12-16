/* Site behaviour: nav, mobile menu, reveal, portfolio filter, demo mount. */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ------------------------------------------------------------- nav */
  var nav = document.querySelector(".nav");
  var onScroll = function () {
    nav.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var menuBtn = document.querySelector(".menu-btn");
  var mobile = document.querySelector(".mobile-menu");
  if (menuBtn && mobile) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", open ? "false" : "true");
      mobile.classList.toggle("is-open", !open);
    });
    mobile.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menuBtn.setAttribute("aria-expanded", "false");
        mobile.classList.remove("is-open");
      }
    });
  }

  /* --------------------------------------------------- active section */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var targets = links
    .map(function (a) {
      var t = document.querySelector(a.getAttribute("href"));
      return t ? { link: a, el: t } : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && targets.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          targets.forEach(function (t) {
            t.link.classList.toggle("is-active", t.el === en.target);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    targets.forEach(function (t) {
      io.observe(t.el);
    });
  }

  /* --------------------------------------------------------- reveal */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            ro.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    reveals.forEach(function (n) {
      ro.observe(n);
    });
  } else {
    reveals.forEach(function (n) {
      n.classList.add("is-in");
    });
  }

  /* -------------------------------------------------------- the demo */
  var holder = document.getElementById("phone-demo");
  if (holder && window.StoreDemo) {
    window.demoApp = window.StoreDemo.mount(holder, { tab: "home", period: "day" });
  }

  /* --------------------------------------------------- work filtering */
  var filters = Array.prototype.slice.call(document.querySelectorAll(".filter"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".pcard"));
  var count = document.getElementById("work-count");

  function applyFilter(value) {
    var shown = 0;
    cards.forEach(function (card) {
      var cats = (card.dataset.cat || "").split(/\s+/);
      var on = value === "all" || cats.indexOf(value) !== -1;
      card.classList.toggle("is-hidden", !on);
      if (on) shown++;
    });
    filters.forEach(function (f) {
      var on = f.dataset.filter === value;
      f.classList.toggle("is-on", on);
      f.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (count) count.textContent = shown;
  }

  filters.forEach(function (f) {
    f.addEventListener("click", function () {
      applyFilter(f.dataset.filter);
    });
  });
  if (filters.length) applyFilter("all");
})();
