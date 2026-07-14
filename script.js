document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector(".mobile-menu");
  const internalLinks = document.querySelectorAll('a[href^="#"]');
  const menuLinks = document.querySelectorAll(".desktop-nav a, .mobile-menu a");
  const faqItems = [...document.querySelectorAll(".faq-item")];
  const serviceCards = [...document.querySelectorAll(".service-card")];
  const staticPhotoSelector = ".hero-visual, .cafe-visual, .clean-photo-frame, .hero-clean-photo, .cafe-clean-photo, .clean-photo-img";
  const isStaticPhotoElement = (element) =>
    element.matches(staticPhotoSelector) ||
    element.querySelector(staticPhotoSelector) ||
    element.closest(".clean-photo-frame");
  const revealItems = [...document.querySelectorAll(".reveal")].filter(
    (item) => !isStaticPhotoElement(item)
  );
  const backToTop = document.querySelector(".back-to-top");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileQuery = window.matchMedia("(max-width: 860px)");
  let scrollTicking = false;

  const setMenuState = (open, returnFocus = false) => {
    if (!menuToggle || !mobileMenu) return;

    mobileMenu.classList.toggle("open", open);
    menuToggle.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    mobileMenu.setAttribute("aria-hidden", String(!open));
    mobileMenu.inert = !open;
    document.body.classList.toggle("menu-open", open);

    if (open) {
      const firstLink = mobileMenu.querySelector("a");
      window.setTimeout(() => firstLink?.focus(), motionQuery.matches ? 0 : 180);
    } else if (returnFocus) {
      menuToggle.focus();
    }
  };

  if (mobileMenu) mobileMenu.inert = true;

  menuToggle?.addEventListener("click", () => {
    setMenuState(!mobileMenu.classList.contains("open"));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu?.classList.contains("open")) {
      setMenuState(false, true);
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (
      mobileMenu?.classList.contains("open") &&
      !header?.contains(event.target)
    ) {
      setMenuState(false);
    }
  });

  mobileQuery.addEventListener("change", (event) => {
    if (!event.matches) setMenuState(false);
  });

  internalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const selector = link.getAttribute("href");
      const target = selector && selector !== "#" ? document.querySelector(selector) : null;
      if (!target) return;

      event.preventDefault();
      setMenuState(false);
      target.scrollIntoView({
        behavior: motionQuery.matches ? "auto" : "smooth",
        block: "start",
      });

      if (history.pushState) history.pushState(null, "", selector);
    });
  });

  const updateScrollState = () => {
    const scrollTop = window.scrollY;
    const scrollableHeight = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );

    header?.classList.toggle("scrolled", scrollTop > 18);
    header?.style.setProperty(
      "--scroll-progress",
      String(Math.min(scrollTop / scrollableHeight, 1))
    );
    backToTop?.classList.toggle("visible", scrollTop > 700);
    scrollTicking = false;
  };

  const requestScrollUpdate = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollState);
  };

  updateScrollState();
  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });

  backToTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: motionQuery.matches ? "auto" : "smooth",
    });
  });

  const setFaqState = (item, open) => {
    const button = item.querySelector("button");
    const answer = item.querySelector(".faq-answer");

    item.classList.toggle("active", open);
    button?.setAttribute("aria-expanded", String(open));
    answer?.setAttribute("aria-hidden", String(!open));
  };

  faqItems.forEach((item, index) => {
    const button = item.querySelector("button");

    button?.addEventListener("click", () => {
      const willOpen = !item.classList.contains("active");
      faqItems.forEach((otherItem) => setFaqState(otherItem, false));
      if (willOpen) setFaqState(item, true);
    });

    button?.addEventListener("keydown", (event) => {
      let destination = null;

      if (event.key === "ArrowDown") destination = faqItems[(index + 1) % faqItems.length];
      if (event.key === "ArrowUp") destination = faqItems[(index - 1 + faqItems.length) % faqItems.length];
      if (event.key === "Home") destination = faqItems[0];
      if (event.key === "End") destination = faqItems[faqItems.length - 1];

      if (destination) {
        event.preventDefault();
        destination.querySelector("button")?.focus();
      }
    });
  });

  const setServiceDetailsState = (card, open) => {
    const button = card.querySelector(".service-detail-toggle");
    const label = button?.querySelector("span");
    const details = card.querySelector(".service-details");

    card.classList.toggle("details-open", open);
    button?.setAttribute("aria-expanded", String(open));
    if (label) label.textContent = open ? "Ocultar detalhes" : "Ver detalhes";
    details?.setAttribute("aria-hidden", String(!open));
  };

  serviceCards.forEach((card) => {
    const button = card.querySelector(".service-detail-toggle");

    button?.addEventListener("click", () => {
      const willOpen = !card.classList.contains("details-open");
      serviceCards.forEach((otherCard) => setServiceDetailsState(otherCard, false));
      if (willOpen) setServiceDetailsState(card, true);
    });
  });

  const staggerGroups = document.querySelectorAll(
    ".cafe-options, .specialties-grid, .process-grid, .services-grid, .differences-grid, .testimonials-grid"
  );

  staggerGroups.forEach((group) => {
    [...group.querySelectorAll(":scope > .reveal")].forEach((item, index) => {
      item.style.setProperty("--reveal-delay", `${Math.min(index * 75, 300)}ms`);
    });
  });

  if ("IntersectionObserver" in window && !motionQuery.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -45px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  const setActiveSection = (id) => {
    menuLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const observedSections = [...document.querySelectorAll("main section[id]")];
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (current) setActiveSection(current.target.id);
      },
      { threshold: [0.12, 0.3, 0.55], rootMargin: "-18% 0px -58% 0px" }
    );

    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  document.querySelectorAll("img:not(.clean-photo-img)").forEach((image) => {
    const markLoaded = () => image.classList.add("is-loaded");
    if (image.complete) markLoaded();
    else image.addEventListener("load", markLoaded, { once: true });
  });

  document.querySelectorAll(".button").forEach((button) => {
    button.addEventListener("pointerdown", () => button.classList.add("is-pressed"));
    ["pointerup", "pointerleave", "pointercancel"].forEach((eventName) => {
      button.addEventListener(eventName, () => button.classList.remove("is-pressed"));
    });
  });

  motionQuery.addEventListener("change", (event) => {
    if (event.matches) revealItems.forEach((item) => item.classList.add("visible"));
  });

  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();
});
