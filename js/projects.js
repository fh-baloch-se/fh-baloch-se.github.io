/* ==========================================================================
   Projects Showcase — Live Store Data, Filtering & Accessible Detail Modal
   ========================================================================== */

(() => {
  "use strict";

  const gridEl = document.getElementById("projects-grid");
  const countEl = document.getElementById("projects-count");
  const filterTabsContainer = document.querySelector(".filter-tabs");

  const modalEl = document.getElementById("project-modal");
  const modalImage = document.getElementById("modal-image");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalStack = document.getElementById("modal-stack");
  const modalSummary = document.getElementById("modal-summary");
  const modalFeatures = document.getElementById("modal-features");
  const modalGithub = document.getElementById("modal-github");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalCloseSecondaryBtn = document.getElementById("modal-close-secondary");

  if (!gridEl || !modalEl) return;

  let lastFocusedEl = null;
  let activeFilter = "all";

  const getProjects = () =>
    window.PortfolioStore ? window.PortfolioStore.getData().projects : [];

  const escapeHtml = (value) =>
    String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const createTagList = (items) =>
    (items || []).map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("");

  const renderFilterTabs = () => {
    if (!filterTabsContainer) return;
    const projects = getProjects();
    const categories = new Map([
      ["all", "All"],
      ["python-db", "Python & Databases"],
      ["c-linux", "C & Linux Systems"],
    ]);

    projects.forEach((p) => {
      if (p.category && p.categoryLabel && !categories.has(p.category)) {
        categories.set(p.category, p.categoryLabel);
      }
    });

    if (!categories.has(activeFilter)) activeFilter = "all";

    filterTabsContainer.innerHTML = Array.from(categories.entries())
      .map(
        ([slug, label]) => `
        <button
          type="button"
          class="filter-tab ${activeFilter === slug ? "is-active" : ""}"
          role="tab"
          aria-selected="${activeFilter === slug ? "true" : "false"}"
          data-filter="${escapeHtml(slug)}"
        >
          ${escapeHtml(label)}
        </button>
      `
      )
      .join("");
  };

  const renderCards = () => {
    renderFilterTabs();
    const projects = getProjects();
    gridEl.innerHTML = projects
      .map(
        (project, index) => `
        <article
          class="card showcase-card reveal is-visible"
          data-category="${escapeHtml(project.category)}"
          data-project-id="${escapeHtml(project.id)}"
          tabindex="0"
          role="button"
          aria-label="Open details for ${escapeHtml(project.title)}"
          style="transition-delay: ${index * 60}ms"
        >
          <div class="showcase-thumb-wrap">
            <img
              src="${escapeHtml(project.thumbnail)}"
              alt="${escapeHtml(project.title)} thumbnail"
              class="showcase-thumb"
              loading="lazy"
            />
            <span class="showcase-category">${escapeHtml(project.categoryLabel)}</span>
          </div>

          <div class="showcase-body">
            <h3 class="showcase-title">${escapeHtml(project.title)}</h3>
            <p class="showcase-summary">${escapeHtml(project.summary)}</p>

            <div class="showcase-tags">
              ${createTagList(project.stack)}
            </div>

            <div class="showcase-footer">
              <span class="showcase-more">
                <span>View Details</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </span>

              <a
                href="${escapeHtml(project.githubUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="showcase-ext-link"
                aria-label="Open ${escapeHtml(project.title)} on GitHub"
              >
                GitHub
              </a>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    applyFilter(activeFilter);
  };

  const openModal = (projectId) => {
    const project = getProjects().find((p) => p.id === projectId);
    if (!project) return;

    lastFocusedEl = document.activeElement;

    modalImage.src = project.thumbnail;
    modalImage.alt = `${project.title} thumbnail`;
    modalCategory.textContent = project.categoryLabel;
    modalTitle.textContent = project.title;
    modalStack.innerHTML = createTagList(project.stack);
    modalSummary.textContent = project.summary;
    modalFeatures.innerHTML = (project.features || [])
      .map((feature) => `<li>${escapeHtml(feature)}</li>`)
      .join("");
    modalGithub.href = project.githubUrl;

    modalEl.classList.add("is-open");
    modalEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modalCloseBtn.focus();
  };

  const closeModal = () => {
    modalEl.classList.remove("is-open");
    modalEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  };

  const applyFilter = (category) => {
    activeFilter = category;
    const projects = getProjects();
    const cards = gridEl.querySelectorAll(".showcase-card");
    let visibleCount = 0;

    cards.forEach((card) => {
      const matches = category === "all" || card.dataset.category === category;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${projects.length} projects`;
    }
  };

  const initEvents = () => {
    if (filterTabsContainer) {
      filterTabsContainer.addEventListener("click", (event) => {
        const tab = event.target.closest(".filter-tab");
        if (!tab) return;
        filterTabsContainer.querySelectorAll(".filter-tab").forEach((t) => {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        applyFilter(tab.dataset.filter || "all");
      });
    }

    gridEl.addEventListener("click", (event) => {
      if (event.target.closest(".showcase-ext-link")) return;
      const card = event.target.closest(".showcase-card");
      if (card) openModal(card.dataset.projectId);
    });

    gridEl.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const card = event.target.closest(".showcase-card");
      if (!card || event.target.closest(".showcase-ext-link")) return;
      event.preventDefault();
      openModal(card.dataset.projectId);
    });

    modalCloseBtn.addEventListener("click", closeModal);
    modalCloseSecondaryBtn.addEventListener("click", closeModal);

    modalEl.addEventListener("click", (event) => {
      if (event.target === modalEl) closeModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modalEl.classList.contains("is-open")) {
        closeModal();
      }
    });
  };

  const openFromHash = () => {
    const hashId = window.location.hash.replace("#", "").trim();
    if (hashId && getProjects().some((p) => p.id === hashId)) {
      openModal(hashId);
    }
  };

  renderCards();
  initEvents();
  openFromHash();

  window.addEventListener("portfolio:updated", renderCards);
})();
