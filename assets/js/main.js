/* ==========================================================================
   MANAR PORTFOLIO — INTERACTIVE ENGINE (AR/EN, DARK/LIGHT, MODAL, FILTERS)
   ========================================================================== */

(() => {
  const DATA = window.PORTFOLIO_DATA;
  const html = document.documentElement;

  const state = {
    lang: localStorage.getItem("manar_lang") || "ar",
    theme: localStorage.getItem("manar_theme") || "dark",
    filter: "all",
    workTab: "experience",
    openServiceIndex: 0
  };

  /* -------------------- DOM ELEMENTS -------------------- */
  const langToggle = document.getElementById("lang-toggle");
  const langLabel = document.getElementById("lang-label");
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");

  const navMenu = document.getElementById("nav-menu");
  const navToggle = document.getElementById("nav-toggle");
  const navClose = document.getElementById("nav-close");
  const navLinks = document.querySelectorAll(".nav__link");

  const projectsGrid = document.getElementById("projects-grid");
  const resultsGrid = document.getElementById("results-grid");
  const filterButtons = document.querySelectorAll(".filter-pill");
  const jumpFilterButtons = document.querySelectorAll("[data-jump-filter]");

  const workTabButtons = document.querySelectorAll(".work__tab");
  const expContainer = document.getElementById("tab-experience");
  const eduContainer = document.getElementById("tab-education");
  const volContainer = document.getElementById("tab-volunteering");

  const servicesGrid = document.getElementById("services-grid");
  const marqueeRow1 = document.getElementById("marquee-row-1");
  const marqueeRow2 = document.getElementById("marquee-row-2");

  const modal = document.getElementById("project-modal");
  const modalDialog = document.getElementById("modal-dialog");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");
  const modalBackdrop = document.getElementById("modal-backdrop");

  const lightbox = document.getElementById("lightbox");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCounter = document.getElementById("lightbox-counter");

  let lightboxImages = [];
  let lightboxIndex = 0;

  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyEmailText = document.getElementById("copy-email-text");
  const copyEmailIcon = document.getElementById("copy-email-icon");
  const emailDisplay = document.getElementById("contact-email-display");

  /* -------------------- HELPERS -------------------- */
  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function encodeAssetPath(path) {
    return path.split("/").map((seg) => encodeURIComponent(seg)).join("/");
  }

  function currentDict() {
    return DATA[state.lang] || DATA.ar;
  }

  /* -------------------- THEME -------------------- */
  function applyTheme(theme) {
    state.theme = theme;
    html.setAttribute("data-theme", theme);
    localStorage.setItem("manar_theme", theme);
    themeIcon.className = theme === "dark" ? "ri-sun-line" : "ri-moon-clear-line";
  }

  themeToggle.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  /* -------------------- LANGUAGE & STATIC COPY -------------------- */
  function applyLanguage(lang) {
    state.lang = lang;
    localStorage.setItem("manar_lang", lang);

    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    langLabel.textContent = lang === "ar" ? "EN" : "ع";

    const dict = currentDict();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.title = dict["meta.title"];
    emailDisplay.textContent = DATA.email;

    renderProjects();
    renderResults();
    renderTimeline(expContainer, dict.experience);
    renderTimeline(eduContainer, dict.education);
    renderTimeline(volContainer, dict.volunteering);
    renderServices();
    renderTestimonials();
  }

  langToggle.addEventListener("click", () => {
    applyLanguage(state.lang === "ar" ? "en" : "ar");
  });

  /* -------------------- PROJECTS & MODAL -------------------- */
  function renderProjects() {
    const dict = currentDict();
    const list = dict.projects.filter(
      (item) => state.filter === "all" || item.category === state.filter
    );

    projectsGrid.innerHTML = "";

    list.forEach((project, idx) => {
      const card = createEl("article", "project-card");
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.addEventListener("click", () => openProjectModal(project));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProjectModal(project);
        }
      });

      const top = createEl("div", "project-card__top");
      top.appendChild(createEl("span", "project-card__num", String(idx + 1).padStart(2, "0")));
      top.appendChild(createEl("span", "project-card__cat", project.categoryLabel));

      const title = createEl("h3", "project-card__title", project.title);
      const tools = createEl("p", "project-card__tools", project.tools);

      const thumb = createEl("div", "project-card__thumb");
      if (project.coverImage) {
        thumb.classList.add("project-card__thumb--has-img");
        const cover = createEl("img", "project-card__thumb-img");
        cover.src = encodeAssetPath(project.coverImage);
        cover.alt = project.title;
        cover.loading = "lazy";
        thumb.appendChild(cover);
      } else {
        thumb.style.background = project.gradient;
      }

      const cta = createEl("span", "project-card__cta");
      cta.appendChild(createEl("i", "ri-arrow-up-line"));

      const badge = createEl("span", "project-card__thumb-badge");
      badge.appendChild(createEl("i", project.gallery ? "ri-gallery-line" : "ri-eye-line"));
      const badgeLabel = project.gallery
        ? `${project.gallery.length} ${dict["projects.designsCount"]}`
        : dict["projects.previewLabel"];
      badge.appendChild(createEl("span", "", badgeLabel));

      thumb.appendChild(cta);
      thumb.appendChild(badge);

      card.append(top, title, tools, thumb);
      projectsGrid.appendChild(card);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      state.filter = btn.getAttribute("data-filter");
      renderProjects();
    });
  });

  jumpFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetFilter = btn.getAttribute("data-jump-filter") || "all";
      state.filter = targetFilter;
      filterButtons.forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === targetFilter);
      });
      renderProjects();
    });
  });

  function renderResults() {
    const list = currentDict().results || [];
    resultsGrid.innerHTML = "";

    list.forEach((item) => {
      const card = createEl("article", "result-card");

      const head = createEl("div", "result-card__head");
      const icon = createEl("div", "result-card__icon");
      icon.appendChild(createEl("i", item.icon));
      head.appendChild(icon);
      head.appendChild(createEl("span", "result-card__status", item.status));

      const metric = createEl("div", "result-card__metric", item.metric);
      const title = createEl("h3", "result-card__title", item.title);
      const desc = createEl("p", "result-card__desc", item.desc);

      const preview = createEl("div", "result-card__preview");
      preview.appendChild(createEl("i", "ri-upload-cloud-2-line"));
      preview.appendChild(createEl("span", "", item.placeholderNote));

      card.append(head, metric, title, desc, preview);
      resultsGrid.appendChild(card);
    });
  }

  function openProjectModal(project) {
    const dict = currentDict();
    modalBody.innerHTML = "";
    const hasGallery = Array.isArray(project.gallery) && project.gallery.length > 0;
    modalDialog.classList.toggle("modal__dialog--wide", hasGallery);

    modalBody.appendChild(createEl("span", "modal__badge", project.categoryLabel));
    modalBody.appendChild(createEl("h3", "modal__title", project.title));
    modalBody.appendChild(createEl("p", "modal__desc", project.description));

    const kpisWrap = createEl("div", "modal__kpis");
    project.kpis.forEach((kpi) => {
      const box = createEl("div", "modal__kpi");
      box.appendChild(createEl("strong", "", kpi.value));
      box.appendChild(createEl("span", "", kpi.label));
      kpisWrap.appendChild(box);
    });
    modalBody.appendChild(kpisWrap);

    const toolsRow = createEl("div", "skill-tags");
    project.tools.split("•").forEach((tool) => {
      toolsRow.appendChild(createEl("span", "skill-tag", tool.trim()));
    });
    modalBody.appendChild(toolsRow);

    if (hasGallery) {
      modalBody.appendChild(
        createEl("h4", "modal__gallery-head", `${dict["projects.galleryHeading"]} (${project.gallery.length})`)
      );
      const galleryGrid = createEl("div", "modal__gallery");
      project.gallery.forEach((imgPath, i) => {
        const itemBtn = createEl("button", "modal__gallery-item");
        itemBtn.type = "button";
        const img = createEl("img");
        img.src = encodeAssetPath(imgPath);
        img.alt = `${project.title} - ${i + 1}`;
        img.loading = "lazy";

        const zoom = createEl("span", "modal__gallery-zoom");
        zoom.appendChild(createEl("i", "ri-zoom-in-line"));

        itemBtn.append(img, zoom);
        itemBtn.addEventListener("click", () => openLightbox(project.gallery, i, project.title));
        galleryGrid.appendChild(itemBtn);
      });
      modalBody.appendChild(galleryGrid);
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (!lightbox.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  function openLightbox(images, index, title) {
    lightboxImages = images;
    lightboxIndex = index;
    updateLightbox(title);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function updateLightbox(title = "") {
    if (!lightboxImages.length) return;
    lightboxImg.src = encodeAssetPath(lightboxImages[lightboxIndex]);
    lightboxImg.alt = `${title} ${lightboxIndex + 1}`;
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxImages.length}`;
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (!modal.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxBackdrop.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => {
    lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
    updateLightbox();
  });
  lightboxNext.addEventListener("click", () => {
    lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
    updateLightbox();
  });

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("is-open")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") {
        lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
        updateLightbox();
      }
      if (e.key === "ArrowRight") {
        lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
        updateLightbox();
      }
      return;
    }
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });

  /* -------------------- TIMELINE (EXPERIENCE / EDUCATION) -------------------- */
  function renderTimeline(container, items) {
    container.innerHTML = "";

    items.forEach((item) => {
      const row = createEl("div", "timeline__item");

      const meta = createEl("div", "timeline__meta");
      meta.appendChild(createEl("h3", "timeline__role", item.role));
      meta.appendChild(createEl("span", "timeline__place", item.place));
      meta.appendChild(createEl("span", "timeline__period", item.period));

      const dot = createEl("span", "timeline__dot");

      const card = createEl("div", "timeline__card");
      card.appendChild(createEl("p", "timeline__desc", item.desc));

      row.append(meta, dot, card);
      container.appendChild(row);
    });
  }

  workTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      workTabButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      expContainer.classList.toggle("is-active", target === "experience");
      eduContainer.classList.toggle("is-active", target === "education");
      volContainer.classList.toggle("is-active", target === "volunteering");
    });
  });

  /* -------------------- SERVICES ACCORDION -------------------- */
  function renderServices() {
    const dict = currentDict();
    servicesGrid.innerHTML = "";

    dict.services.forEach((srv, index) => {
      const card = createEl(
        "article",
        `service-card ${srv.featured ? "service-card--featured" : ""} ${state.openServiceIndex === index ? "is-open" : ""}`
      );

      const header = createEl("div", "service-card__header");
      const left = createEl("div");
      const iconBox = createEl("div", "service-card__icon");
      iconBox.appendChild(createEl("i", srv.icon));
      left.appendChild(iconBox);
      if (srv.badge) {
        left.appendChild(createEl("span", "service-card__badge", srv.badge));
      }
      left.appendChild(createEl("h3", "service-card__title", srv.title));
      left.appendChild(createEl("p", "service-card__desc", srv.desc));

      const toggle = createEl("button", "service-card__toggle");
      toggle.type = "button";
      toggle.setAttribute("aria-label", srv.title);
      toggle.appendChild(createEl("i", "ri-arrow-down-s-line"));

      header.append(left, toggle);
      header.addEventListener("click", () => {
        state.openServiceIndex = state.openServiceIndex === index ? -1 : index;
        renderServices();
      });

      const body = createEl("div", "service-card__body");
      const inner = createEl("div", "service-card__inner");
      inner.appendChild(createEl("span", "service-card__label", dict["services.toolsLabel"]));

      const tags = createEl("div", "skill-tags");
      srv.skills.forEach((skill) => {
        tags.appendChild(createEl("span", "skill-tag", skill));
      });

      inner.appendChild(tags);
      body.appendChild(inner);
      card.append(header, body);
      servicesGrid.appendChild(card);
    });
  }

  /* -------------------- TESTIMONIALS MARQUEE -------------------- */
  function buildTestimonialCard(item) {
    const card = createEl("article", "testimonial-card");

    const head = createEl("div", "testimonial-card__head");
    const author = createEl("div", "testimonial-card__author");
    author.appendChild(createEl("div", "testimonial-card__avatar", item.initials));

    const meta = createEl("div");
    meta.appendChild(createEl("div", "testimonial-card__name", item.name));
    meta.appendChild(createEl("div", "testimonial-card__role", item.role));
    author.appendChild(meta);

    const stars = createEl("div", "testimonial-card__stars");
    stars.textContent = "★★★★★";

    head.append(author, stars);
    card.append(head, createEl("p", "testimonial-card__quote", item.quote));
    return card;
  }

  function renderTestimonials() {
    const list = currentDict().testimonials;
    [marqueeRow1, marqueeRow2].forEach((track, rowIdx) => {
      track.innerHTML = "";
      const ordered = rowIdx === 1 ? [...list].reverse() : list;
      // Duplicate once for seamless 50% infinite marquee loop
      [...ordered, ...ordered].forEach((item) => {
        track.appendChild(buildTestimonialCard(item));
      });
    });
  }

  /* -------------------- COPY EMAIL -------------------- */
  let copyTimer;
  copyEmailBtn.addEventListener("click", async () => {
    const dict = currentDict();
    try {
      await navigator.clipboard.writeText(DATA.email);
    } catch {
      // Fallback if clipboard API is restricted
      const temp = document.createElement("input");
      temp.value = DATA.email;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
    }

    copyEmailText.textContent = dict["contact.copiedBtn"];
    copyEmailIcon.className = "ri-check-line";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyEmailText.textContent = currentDict()["contact.copyBtn"];
      copyEmailIcon.className = "ri-file-copy-line";
    }, 2200);
  });

  /* -------------------- MOBILE MENU -------------------- */
  function closeNav() {
    navMenu.classList.remove("is-open");
  }

  navToggle.addEventListener("click", () => navMenu.classList.add("is-open"));
  navClose.addEventListener("click", closeNav);
  navLinks.forEach((link) => link.addEventListener("click", closeNav));

  /* -------------------- SCROLL SPY & REVEAL -------------------- */
  const sections = document.querySelectorAll("main section[id]");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  window.addEventListener("scroll", () => {
    const y = window.scrollY + 140;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute("id");
      const link = document.querySelector(`.nav__link[href="#${id}"]`);
      if (link) {
        link.classList.toggle("is-active", y >= top && y < top + height);
      }
    });
  });

  /* -------------------- DESKTOP CURSOR -------------------- */
  const cursor = document.querySelector(".cursor");
  if (cursor && window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("mousemove", (e) => {
      cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    });

    document.addEventListener("mouseover", (e) => {
      const interactive = e.target.closest("a, button, .project-card, .service-card__header");
      cursor.classList.toggle("is-hover", Boolean(interactive));
    });
  }

  /* -------------------- INIT -------------------- */
  document.getElementById("footer-year").textContent = new Date().getFullYear();
  applyTheme(state.theme);
  applyLanguage(state.lang);
})();
