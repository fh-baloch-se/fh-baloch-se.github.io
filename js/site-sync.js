/* ==========================================================================
   Site-Wide Live Sync — Updates Home, About, Skills, Education & Footers
   ========================================================================== */

(() => {
  "use strict";

  const Store = window.PortfolioStore;
  if (!Store) return;

  const escapeHtml = (val) =>
    String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const syncFooterContacts = (data) => {
    const footerList = document.getElementById("footer-connect-links");
    if (!footerList || !Array.isArray(data.contacts)) return;

    footerList.innerHTML = data.contacts
      .map((c) => {
        const isExternal = /^https?:\/\//i.test(c.url);
        return `
          <li>
            <a href="${escapeHtml(c.url)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""}>
              <span class="footer-contact-icon" aria-hidden="true">${window.PortfolioContactIcons?.[c.icon] || window.PortfolioContactIcons?.globe || ""}</span>
              ${escapeHtml(c.label)} (${escapeHtml(c.value)})
            </a>
          </li>
        `;
      })
      .join("");
  };

  const syncHomePage = (data) => {
    const heroBadge = document.getElementById("home-role-badge");
    const heroIntro = document.getElementById("home-headline");
    const heroImg = document.getElementById("home-profile-img");
    const heroActions = document.getElementById("home-hero-actions");
    const homeProjectsGrid = document.getElementById("home-projects-grid");

    if (heroBadge) {
      heroBadge.innerHTML = `<span class="badge-dot" aria-hidden="true"></span> ${escapeHtml(data.profile.roleBadge)}`;
    }
    if (heroIntro) heroIntro.textContent = data.profile.headline;
    if (heroImg) heroImg.src = data.profile.profileImage;

    if (heroActions) {
      const existingResume = heroActions.querySelector(".resume-btn");
      if (data.profile.resumeUrl) {
        if (!existingResume) {
          const a = document.createElement("a");
          a.className = "btn btn-secondary resume-btn";
          a.href = data.profile.resumeUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = "Download CV";
          heroActions.appendChild(a);
        } else {
          existingResume.href = data.profile.resumeUrl;
        }
      } else if (existingResume) {
        existingResume.remove();
      }
    }

    if (homeProjectsGrid) {
      const featured = (data.projects || []).filter((p) => p.showOnHome !== false).slice(0, 3);
      homeProjectsGrid.innerHTML = featured
        .map(
          (p, idx) => `
          <a href="projects.html#${escapeHtml(p.id)}" class="card project-card reveal is-visible" style="transition-delay: ${idx * 70}ms">
            <div>
              <div class="project-slot-top">
                <span class="project-index">0${idx + 1} // ${escapeHtml(p.categoryLabel.toUpperCase())}</span>
                <span class="project-status">Featured</span>
              </div>
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.summary)}</p>
            </div>
            <div class="project-tags">
              ${p.stack.slice(0, 3).map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join("")}
            </div>
          </a>
        `
        )
        .join("");
    }
  };

  const syncAboutPage = (data) => {
    const bio1 = document.getElementById("about-bio-p1");
    const bio2 = document.getElementById("about-bio-p2");
    const standing = document.getElementById("about-standing");
    const aboutImg = document.getElementById("about-profile-img");
    const resumeWrap = document.getElementById("about-resume-btn");

    if (bio1) bio1.textContent = data.profile.bioParagraph1;
    if (bio2) bio2.textContent = data.profile.bioParagraph2;
    if (standing) standing.textContent = data.profile.semesterStatus;
    if (aboutImg) aboutImg.src = data.profile.profileImage;
    if (resumeWrap) {
      if (data.profile.resumeUrl) {
        resumeWrap.href = data.profile.resumeUrl;
        resumeWrap.hidden = false;
      } else {
        resumeWrap.hidden = true;
      }
    }
  };

  const syncSkillsPage = (data) => {
    const grid = document.getElementById("skills-category-grid");
    const learningGrid = document.getElementById("learning-items-grid");

    if (grid && data.skills && Array.isArray(data.skills.categories)) {
      const groupedMap = new Map();
      data.skills.categories.forEach((cat) => {
        const cleanTitle = String(cat.title || "").trim();
        if (!cleanTitle) return;
        const key = cleanTitle.toLowerCase();
        if (!groupedMap.has(key)) {
          groupedMap.set(key, {
            title: cleanTitle,
            accent: cat.accent || "orange",
            items: [],
          });
        }
        const entry = groupedMap.get(key);
        (cat.items || []).forEach((item) => {
          const cleanItem = String(item || "").trim();
          if (cleanItem && !entry.items.some((existing) => existing.toLowerCase() === cleanItem.toLowerCase())) {
            entry.items.push(cleanItem);
          }
        });
      });

      grid.innerHTML = Array.from(groupedMap.values())
        .map(
          (cat) => `
          <article class="card skill-group-card reveal is-visible">
            <div class="skill-group-header">
              <div class="skill-group-icon ${cat.accent === "blue" ? "skill-group-icon--blue" : ""}" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
              </div>
              <h2>${escapeHtml(cat.title)}</h2>
            </div>
            <div class="skill-chip-list">
              ${cat.items.map((item) => `<span class="skill-chip">${escapeHtml(item)}</span>`).join("")}
            </div>
          </article>
        `
        )
        .join("");
    }

    if (learningGrid && data.skills && Array.isArray(data.skills.currentlyLearning)) {
      learningGrid.innerHTML = data.skills.currentlyLearning
        .map(
          (item) => `
          <div class="learning-item">
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
          </div>
        `
        )
        .join("");
    }
  };

  const syncEducationPage = (data) => {
    const eduGrid = document.getElementById("edu-formal-grid");
    const certsGrid = document.getElementById("edu-certs-grid");

    if (eduGrid && data.education && Array.isArray(data.education.formal)) {
      eduGrid.innerHTML = data.education.formal
        .map(
          (item) => `
          <article class="card edu-card reveal is-visible">
            <span class="edu-period ${item.accent === "blue" ? "edu-period--blue" : ""}">${escapeHtml(item.period)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p class="edu-institution">${escapeHtml(item.institution)}</p>
            <p class="edu-meta">${escapeHtml(item.description)}${item.status ? " &bull; " + escapeHtml(item.status) : ""}</p>
          </article>
        `
        )
        .join("");
    }

    if (certsGrid && data.education && Array.isArray(data.education.certificates)) {
      const grouped = data.education.certificates.reduce((acc, cert) => {
        const key = cert.provider || "Other";
        if (!acc[key]) acc[key] = [];
        acc[key].push(cert);
        return acc;
      }, {});

      certsGrid.innerHTML = Object.entries(grouped)
        .map(
          ([provider, list], idx) => `
          <article class="card cert-provider-card reveal is-visible">
            <div class="skill-group-header">
              <div class="skill-group-icon ${idx % 2 === 0 ? "skill-group-icon--blue" : ""}" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="8" r="6" />
                  <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                </svg>
              </div>
              <h3>${escapeHtml(provider)}</h3>
            </div>
            <ul class="cert-list ${idx % 2 === 0 ? "cert-list--blue" : ""}">
              ${list.map((c) => `<li>${escapeHtml(c.title)} <span style="color:var(--text-muted);font-size:0.78rem">(${escapeHtml(c.date || "Completed")})</span></li>`).join("")}
            </ul>
          </article>
        `
        )
        .join("");
    }
  };

  const syncAll = () => {
    const data = Store.getData();
    syncFooterContacts(data);
    syncHomePage(data);
    syncAboutPage(data);
    syncSkillsPage(data);
    syncEducationPage(data);
  };

  document.addEventListener("DOMContentLoaded", syncAll);
  window.addEventListener("portfolio:updated", syncAll);
})();
