const PROJECTS_DATA_URL = "data/projects.json";
const SITE_DATA_URL = "data/site.json";

const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxClose = document.querySelector(".lightbox-close");

function initLightbox() {
  if (!lightbox || !lightboxImage || !lightboxClose) return;

  document.addEventListener("click", (event) => {
    const link = event.target.closest(".gallery a");
    if (!link) return;
    event.preventDefault();
    const src = link.getAttribute("href");
    if (!src) return;
    lightboxImage.src = src;
    lightboxImage.alt = link.querySelector("img")?.alt || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  });

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImage.src = "";
  };

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });
}

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (!node || typeof value !== "string") return;
  node.textContent = value;
}

function setEmail(selector, email) {
  const node = document.querySelector(selector);
  if (!node || typeof email !== "string") return;
  node.textContent = email;
  node.setAttribute("href", `mailto:${email}`);
}

function renderSiteLists(site) {
  const heroStats = document.querySelector('[data-site-list="hero_stats"]');
  if (heroStats && Array.isArray(site.hero?.stats)) {
    heroStats.innerHTML = site.hero.stats
      .map((item) => `<div><span>${item.label}</span><p>${item.value}</p></div>`)
      .join("");
  }

  const heroPills = document.querySelector('[data-site-list="hero_pills"]');
  if (heroPills && Array.isArray(site.hero?.card?.pills)) {
    heroPills.innerHTML = site.hero.card.pills.map((pill) => `<span>${pill}</span>`).join("");
  }

  const aboutCards = document.querySelector('[data-site-list="about_cards"]');
  if (aboutCards && Array.isArray(site.about?.cards)) {
    aboutCards.innerHTML = site.about.cards
      .map((item) => `<article><h3>${item.title}</h3><p>${item.copy}</p></article>`)
      .join("");
  }

  const socials = document.querySelector('[data-site-list="contact_socials"]');
  if (socials && Array.isArray(site.contact?.socials)) {
    socials.innerHTML = site.contact.socials
      .map((item) => `<a href="${item.url}" target="_blank" rel="noopener">${item.label}</a>`)
      .join("");
  }
}

async function loadAndRenderSiteContent() {
  const response = await fetch(SITE_DATA_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load site content: ${response.status}`);
  }

  const site = await response.json();

  setText('[data-site="brand"]', site.brand);
  setText('[data-site="nav_about"]', site.nav?.about);
  setText('[data-site="nav_projects"]', site.nav?.projects);
  setText('[data-site="nav_contact"]', site.nav?.contact);
  setText('[data-site="cv_label"]', site.cv_label);

  setText('[data-site="hero_eyebrow"]', site.hero?.eyebrow);
  setText('[data-site="hero_title"]', site.hero?.title);
  setText('[data-site="hero_lead"]', site.hero?.lead);
  setText('[data-site="hero_primary_cta"]', site.hero?.primary_cta);
  setText('[data-site="hero_secondary_cta"]', site.hero?.secondary_cta);
  setText('[data-site="hero_card_label"]', site.hero?.card?.label);
  setText('[data-site="hero_card_title"]', site.hero?.card?.title);
  setText('[data-site="hero_card_copy"]', site.hero?.card?.copy);

  setText('[data-site="about_title"]', site.about?.title);
  setText('[data-site="about_subtitle"]', site.about?.subtitle);

  setText('[data-site="projects_title"]', site.projects?.title);
  setText('[data-site="projects_subtitle"]', site.projects?.subtitle);

  setText('[data-site="contact_title"]', site.contact?.title);
  setText('[data-site="contact_subtitle"]', site.contact?.subtitle);
  setText('[data-site="contact_card_title"]', site.contact?.card_title);
  setText('[data-site="contact_card_copy"]', site.contact?.card_copy);
  setEmail('[data-site="contact_email"]', site.contact?.email);

  setText('[data-site="footer_copy"]', site.footer?.copy);
  setText('[data-site="footer_back_to_top"]', site.footer?.back_to_top);

  renderSiteLists(site);
}

function renderVideoPane(project) {
  if (project.video?.embed) {
    const title = project.video.title || `${project.title} video`;
    return `
      <div class="video-embed">
        <iframe
          src="${project.video.embed}"
          title="${title}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        ></iframe>
      </div>
    `;
  }

  return `<div class="video-placeholder">Video will be added soon.</div>`;
}

function renderScreensPane(project) {
  const screens = Array.isArray(project.screens) ? project.screens : [];
  if (!screens.length) {
    return `<div class="video-placeholder">No screenshots added yet.</div>`;
  }

  const items = screens
    .map(
      (screen) => `
      <a href="${screen.src}" class="thumb">
        <img src="${screen.src}" alt="${screen.alt || `${project.title} screenshot`}" />
      </a>
    `
    )
    .join("");

  return `<div class="gallery">${items}</div>`;
}

function renderCodePane(project) {
  const actions = Array.isArray(project.code?.actions) ? project.code.actions : [];
  const buttons = actions
    .map((action) => {
      const className = action.style === "ghost" ? "btn btn-small btn-ghost" : "btn btn-small";
      return `
        <a class="${className}" href="${action.url}" target="_blank" rel="noopener">${action.label}</a>
      `;
    })
    .join("");

  return `
    <p class="pane-copy">${project.code?.copy || "Project links are available below."}</p>
    <div class="project-actions">${buttons}</div>
  `;
}

function renderProjectCard(project) {
  const tags = (project.tags || []).map((tag) => `<span>${tag}</span>`).join("");

  return `
    <article class="project-card is-visible" data-reveal data-project-id="${project.id}">
      <header>
        <h3>${project.title}</h3>
        <p class="meta">${project.meta}</p>
      </header>
      <p>${project.description}</p>
      <div class="project-tags">${tags}</div>
      <div class="project-tabs" role="tablist" aria-label="${project.title} content">
        <button class="tab-btn is-active" type="button" role="tab" aria-selected="true" data-tab="video">Video</button>
        <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="screens">Images</button>
        <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="code">Details</button>
      </div>
      <div class="project-pane is-active" data-pane="video">
        ${renderVideoPane(project)}
      </div>
      <div class="project-pane" data-pane="screens">
        ${renderScreensPane(project)}
      </div>
      <div class="project-pane" data-pane="code">
        ${renderCodePane(project)}
      </div>
    </article>
  `;
}

function setProjectTab(projectId, targetTab) {
  const cards = document.querySelectorAll(`.project-card[data-project-id="${projectId}"]`);
  cards.forEach((card) => {
    card.querySelectorAll(".tab-btn").forEach((tab) => {
      const isActive = tab.dataset.tab === targetTab;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    card.querySelectorAll(".project-pane").forEach((pane) => {
      pane.classList.toggle("is-active", pane.dataset.pane === targetTab);
    });
  });
}

function initTabs() {
  document.addEventListener("click", (event) => {
    const tab = event.target.closest(".tab-btn");
    if (!tab) return;

    const card = tab.closest(".project-card");
    if (!card) return;

    // Non-focused card click should only move focus in carousel.
    if (!card.classList.contains("is-active")) return;

    const projectId = card.dataset.projectId;
    if (!projectId) return;
    setProjectTab(projectId, tab.dataset.tab);
  });
}

function getProjectIdFromUrl() {
  return new URLSearchParams(window.location.search).get("project");
}

function setProjectIdInUrl(projectId) {
  if (!projectId) return;
  const url = new URL(window.location.href);
  if (url.searchParams.get("project") === projectId) return;
  url.searchParams.set("project", projectId);
  const search = url.searchParams.toString();
  const next = `${url.pathname}${search ? `?${search}` : ""}${url.hash}`;
  window.history.replaceState(null, "", next);
}

function initCarousel(initialProjectId = null) {
  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector("[data-track]");
    const prev = carousel.querySelector(".carousel-btn.prev");
    const next = carousel.querySelector(".carousel-btn.next");
    if (!track || !prev || !next) return;

    const originals = Array.from(track.querySelectorAll(".project-card"));
    if (originals.length <= 1) {
      prev.disabled = true;
      next.disabled = true;
      originals[0]?.classList.add("is-active");
      if (originals[0]?.dataset.projectId) {
        setProjectIdInUrl(originals[0].dataset.projectId);
      }
      return;
    }

    const initialOriginalIndex = initialProjectId
      ? originals.findIndex((card) => card.dataset.projectId === initialProjectId)
      : -1;

    const firstClone = originals[0].cloneNode(true);
    const lastClone = originals[originals.length - 1].cloneNode(true);
    firstClone.dataset.clone = "true";
    lastClone.dataset.clone = "true";
    track.insertBefore(lastClone, originals[0]);
    track.appendChild(firstClone);

    const getSlides = () => Array.from(track.querySelectorAll(".project-card"));
    const getStep = () => {
      const first = track.querySelector(".project-card");
      if (!first) return 0;
      const gap = parseFloat(window.getComputedStyle(track).gap || "0");
      return first.offsetWidth + gap;
    };
    const transitionValue = "transform 0.34s cubic-bezier(0.22, 0.61, 0.36, 1)";
    const swipeThreshold = 44;

    let index = initialOriginalIndex >= 0 ? initialOriginalIndex + 1 : 1;
    let animating = false;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDeltaX = 0;
    let touchDeltaY = 0;
    let touchActive = false;

    const setActiveState = () => {
      const slides = getSlides();
      slides.forEach((slide, i) => {
        const isActive = i === index;
        const isSide = i === index - 1 || i === index + 1;
        slide.classList.toggle("is-active", isActive);
        slide.classList.toggle("is-side", isSide);
      });

      const activeId = slides[index]?.dataset.projectId;
      if (activeId) setProjectIdInUrl(activeId);
    };

    const applyTransform = () => {
      const x = -Math.round(index * getStep());
      track.style.transform = `translate3d(${x}px, 0, 0)`;
    };

    const render = (animated) => {
      track.style.transition = animated ? transitionValue : "none";
      applyTransform();
      setActiveState();
    };

    const move = (delta) => {
      if (animating) return;
      animating = true;
      index += delta;
      render(true);
    };

    prev.disabled = false;
    next.disabled = false;
    render(false);

    prev.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));

    track.addEventListener("transitionend", (event) => {
      if (event.propertyName !== "transform") return;
      const max = originals.length;

      if (index === 0 || index === max + 1) {
        index = index === 0 ? max : 1;
        carousel.classList.add("is-loop-jumping");
        track.style.transition = "none";
        applyTransform();
        // Force layout before restoring transition so wrap is visually seamless.
        void track.offsetWidth;
        setActiveState();
        requestAnimationFrame(() => {
          track.style.transition = transitionValue;
          requestAnimationFrame(() => {
            carousel.classList.remove("is-loop-jumping");
          });
        });
      }

      animating = false;
    });

    track.addEventListener("click", (event) => {
      const card = event.target.closest(".project-card");
      if (!card) return;
      const slides = getSlides();
      const clickedIndex = slides.indexOf(card);
      if (clickedIndex === -1 || clickedIndex === index) return;
      event.preventDefault();
      move(clickedIndex > index ? 1 : -1);
    });

    // Mobile swipe navigation.
    carousel.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length !== 1) return;
        const touch = event.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        touchDeltaX = 0;
        touchDeltaY = 0;
        touchActive = true;
      },
      { passive: true },
    );

    carousel.addEventListener(
      "touchmove",
      (event) => {
        if (!touchActive || event.touches.length !== 1) return;
        const touch = event.touches[0];
        touchDeltaX = touch.clientX - touchStartX;
        touchDeltaY = touch.clientY - touchStartY;
        if (Math.abs(touchDeltaX) > Math.abs(touchDeltaY) + 6) {
          event.preventDefault();
        }
      },
      { passive: false },
    );

    carousel.addEventListener("touchend", () => {
      if (!touchActive) return;
      if (Math.abs(touchDeltaX) > Math.abs(touchDeltaY) && Math.abs(touchDeltaX) >= swipeThreshold) {
        move(touchDeltaX > 0 ? -1 : 1);
      }
      touchActive = false;
    });

    carousel.addEventListener("touchcancel", () => {
      touchActive = false;
    });

    window.addEventListener("resize", () => {
      render(false);
    });
  });
}

function initHeaderHideOnScroll() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;

  const onScroll = () => {
    const currentY = window.scrollY;
    const delta = currentY - lastY;
    if (Math.abs(delta) < 6) return;
    if (currentY > 120 && delta > 0) {
      header.classList.add("is-hidden");
    } else {
      header.classList.remove("is-hidden");
    }
    lastY = currentY;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
      ticking = true;
    }
  });
}

async function loadAndRenderProjects() {
  const response = await fetch(PROJECTS_DATA_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load projects: ${response.status}`);
  }

  const projects = await response.json();
  if (!Array.isArray(projects) || !projects.length) return;

  document.querySelectorAll("[data-track]").forEach((track) => {
    track.innerHTML = projects.map(renderProjectCard).join("");
  });
}

async function init() {
  initLightbox();
  initTabs();
  initHeaderHideOnScroll();

  try {
    await loadAndRenderSiteContent();
    await loadAndRenderProjects();
    initCarousel(getProjectIdFromUrl());
  } catch (error) {
    console.error(error);
  }
}

init();
