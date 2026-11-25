(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // ---------- Footer year ----------
  const yearEl = $("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Scroll: header state, progress bar, back-to-top ----------
  const header = $("siteHeader");
  const progress = $("progress");
  const toTop = $("toTop");
  let scrollTicking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    header.classList.toggle("scrolled", y > 24);
    toTop.classList.toggle("show", y > 600);
    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        requestAnimationFrame(onScroll);
        scrollTicking = true;
      }
    },
    { passive: true },
  );
  onScroll();

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  // ---------- Mobile menu ----------
  const menuBtn = $("menuBtn");
  const nav = $("mobileNav");

  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menuBtn.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    root.classList.toggle("menu-open", open);
  };

  menuBtn.addEventListener("click", () =>
    setMenu(!nav.classList.contains("open")),
  );

  nav
    .querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", () => setMenu(false)));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  window.matchMedia("(min-width: 861px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });

  // ---------- Typed headline ----------
  const typed = $("typed");
  const roles = [
    "Aspiring Full Stack Developer",
    "Software Developer",
    "AI Enthusiast",
  ];

  if (typed) {
    if (reduceMotion) {
      typed.textContent = roles[0];
    } else {
      let roleIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const step = () => {
        const word = roles[roleIndex];
        charIndex += deleting ? -1 : 1;
        typed.textContent = word.slice(0, charIndex);

        let wait = deleting ? 40 : 80;
        if (!deleting && charIndex === word.length) {
          deleting = true;
          wait = 1500;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          wait = 350;
        }
        setTimeout(step, wait);
      };
      step();
    }
  }

  // ---------- Scroll reveal ----------
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealIO = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    revealEls.forEach((el) => revealIO.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // ---------- Stat count-up ----------
  const stats = $("stats");
  const countEls = document.querySelectorAll("[data-count]");

  const animateCount = (el) => {
    const end = Number(el.dataset.count);
    if (reduceMotion) {
      el.textContent = end;
      return;
    }
    el.textContent = "0";
    const duration = 1400;
    const start = performance.now();
    const frame = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  if (stats && "IntersectionObserver" in window) {
    const statsIO = new IntersectionObserver(
      (entries, observer) => {
        if (entries[0].isIntersecting) {
          countEls.forEach(animateCount);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    statsIO.observe(stats);
  }

  // ---------- Active nav link ----------
  const navLinks = nav.querySelectorAll('a[href^="#"]');

  if ("IntersectionObserver" in window) {
    const sectionIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) =>
            link.classList.toggle("active", link.getAttribute("href") === id),
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document
      .querySelectorAll("main section[id]")
      .forEach((section) => sectionIO.observe(section));
  }

  // ---------- Project filters ----------
  const filterButtons = document.querySelectorAll(".filter");
  const projectCards = document.querySelectorAll(".project[data-tags]");
  const filterCount = $("filterCount");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      let visible = 0;
      projectCards.forEach((card) => {
        const show =
          filter === "all" || card.dataset.tags.split(" ").includes(filter);
        card.hidden = !show;
        if (show) visible++;
      });

      if (filterCount) {
        filterCount.textContent = `Showing ${visible} ${visible === 1 ? "project" : "projects"}`;
      }
    });
  });

  // ---------- Copy email ----------
  const toast = $("toast");
  let toastTimer;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  };

  const copyBtn = $("copyEmail");
  const email = "mukeshmeganathan23@gmail.com";

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      showToast("Email copied to clipboard");
    } catch {
      showToast(`Copy not available. Email: ${email}`);
    }
  });
})();
