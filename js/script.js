(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "portfolio-theme";
  var LANG_KEY = "portfolio-lang";

  /* ---------------- Theme (dark default) ---------------- */
  var themeToggle = document.getElementById("themeToggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }

  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    applyTheme(saved === "light" ? "light" : "dark");
  })();

  themeToggle.addEventListener("click", function () {
    var current = root.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  /* ---------------- Language (English default) ---------------- */
  var langToggle = document.getElementById("langToggle");
  var langLabel = document.getElementById("langLabel");

  function applyLanguage(lang) {
    root.setAttribute("lang", lang);
    root.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

    document.querySelectorAll("[data-en]").forEach(function (el) {
      var value = lang === "ar" ? el.getAttribute("data-ar") : el.getAttribute("data-en");
      if (value !== null) el.textContent = value;
    });

    document.querySelectorAll("[data-en-ph]").forEach(function (el) {
      var value = lang === "ar" ? el.getAttribute("data-ar-ph") : el.getAttribute("data-en-ph");
      if (value !== null) el.setAttribute("placeholder", value);
    });

    langLabel.textContent = lang === "ar" ? "EN" : "عربي";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }

  (function initLanguage() {
    var saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) {}
    applyLanguage(saved === "ar" ? "ar" : "en");
  })();

  langToggle.addEventListener("click", function () {
    var current = root.getAttribute("lang") === "ar" ? "en" : "ar";
    applyLanguage(current);
  });

  /* ---------------- Mobile menu ---------------- */
  var menuToggle = document.getElementById("menuToggle");
  var navLinks = document.getElementById("navLinks");

  menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("open");
    });
  });

  /* ---------------- Footer year ---------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- Icons (Lucide) ---------------- */
  if (window.lucide) lucide.createIcons();

  /* ---------------- Animation (GSAP) ---------------- */
  if (window.gsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    if (window.ScrollSmoother) gsap.registerPlugin(ScrollSmoother);

    var reduceMotion = false;

    // Silky smooth scrolling — wrapper only becomes fixed/clipped once this succeeds
    if (window.ScrollSmoother && !reduceMotion) {
      ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.2,
        effects: true,
        normalizeScroll: true
      });
      root.classList.add("smoother-active");
    }

    if (!reduceMotion) {
      // Hero entrance — staggered on page load
      var heroTl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.8 } });
      heroTl
        .from(".hero .eyebrow", { opacity: 0, y: 16 })
        .from(".hero-title", { opacity: 0, y: 24 }, "-=0.5")
        .from(".hero-intro", { opacity: 0, y: 20 }, "-=0.55")
        .from(".hero-cta .btn", { opacity: 0, y: 16, stagger: 0.12 }, "-=0.5")
        .from(".hero-visual", { opacity: 0, scale: 0.92, duration: 1 }, "-=0.6");

      // Scroll-triggered reveals for the rest of the page
      gsap.utils.toArray(".reveal").forEach(function (el) {
        gsap.from(el, {
          opacity: 0,
          y: 28,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" }
        });
      });

      // Cinematic scrub reveal for section titles — tied directly to scroll position
      gsap.utils.toArray(".section-title").forEach(function (el) {
        gsap.fromTo(el,
          { opacity: 0.15, scale: 0.94 },
          {
            opacity: 1, scale: 1, ease: "none",
            scrollTrigger: { trigger: el, start: "top 95%", end: "top 55%", scrub: 0.6 }
          }
        );
      });

      // Subtle magnetic hover on buttons
      document.querySelectorAll(".btn").forEach(function (btn) {
        btn.addEventListener("mouseenter", function () {
          gsap.to(btn, { scale: 1.04, duration: 0.25, ease: "power2.out" });
        });
        btn.addEventListener("mouseleave", function () {
          gsap.to(btn, { scale: 1, duration: 0.3, ease: "power2.out" });
        });
      });

      // Nav: condense + active-link tracking as you scroll
      if (window.ScrollTrigger) {
        var navEl = document.getElementById("top");

        ScrollTrigger.create({
          start: "top -80",
          end: 99999,
          onUpdate: function (self) {
            navEl.classList.toggle("nav-scrolled", self.scroll() > 80);
          }
        });

        var navLinkEls = document.querySelectorAll(".nav-links a");
        var sectionIds = ["about", "skills", "projects", "experience", "services", "contact"];

        function setActiveLink(id) {
          navLinkEls.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + id);
          });
        }

        sectionIds.forEach(function (id) {
          var sectionEl = document.getElementById(id);
          if (!sectionEl) return;
          ScrollTrigger.create({
            trigger: sectionEl,
            start: "top 45%",
            end: "bottom 45%",
            onEnter: function () { setActiveLink(id); },
            onEnterBack: function () { setActiveLink(id); }
          });
        });
      }

      // Project cards: tilt toward the cursor
      document.querySelectorAll(".project-card").forEach(function (card) {
        card.addEventListener("mousemove", function (e) {
          var rect = card.getBoundingClientRect();
          var px = (e.clientX - rect.left) / rect.width;
          var py = (e.clientY - rect.top) / rect.height;
          gsap.to(card, {
            rotateX: (py - 0.5) * -10,
            rotateY: (px - 0.5) * 10,
            y: -6,
            duration: 0.4,
            ease: "power2.out"
          });
        });
        card.addEventListener("mouseleave", function () {
          gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.5, ease: "power2.out" });
        });
      });
    }
  }

  /* ---------------- Code typing animation (skills section phone mockup) ---------------- */
  var typedCode = document.getElementById("typedCode");

  if (typedCode) {
    var snippet = [
      "class HomeScreen extends StatelessWidget {",
      "  @override",
      "  Widget build(BuildContext context) {",
      "    return Scaffold(",
      "      body: Center(",
      "        child: Text('Hello, Flutter'),",
      "      ),",
      "    );",
      "  }",
      "}"
    ].join("\n");

    var i = 0;
    var typingSpeed = 38;
    var pauseAfterType = 2200;
    var pauseAfterErase = 500;
    var eraseSpeed = 14;

    function typeStep() {
      if (i <= snippet.length) {
        typedCode.textContent = snippet.slice(0, i);
        i++;
        setTimeout(typeStep, typingSpeed);
      } else {
        setTimeout(eraseStep, pauseAfterType);
      }
    }

    function eraseStep() {
      if (i > 0) {
        i--;
        typedCode.textContent = snippet.slice(0, i);
        setTimeout(eraseStep, eraseSpeed);
      } else {
        setTimeout(typeStep, pauseAfterErase);
      }
    }

    typeStep();
  }
})();
