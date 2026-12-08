/* ==========================================================================
   Admin Panel Controller — SHA-256 Auth & Full Portfolio CRUD
   ========================================================================== */

(() => {
  "use strict";

  const SESSION_KEY = "fida_admin_unlocked_v1";
  const Store = window.PortfolioStore;
  if (!Store) return;
  const Supabase = window.SupabasePortfolio;
  if (!Supabase) return;

  const authGate = document.getElementById("admin-auth-gate");
  const dashboard = document.getElementById("admin-dashboard");
  const loginForm = document.getElementById("admin-login-form");
  const loginEmailInput = document.getElementById("admin-email-input");
  const loginInput = document.getElementById("admin-password-input");
  const loginError = document.getElementById("admin-login-error");
  const logoutBtn = document.getElementById("admin-logout-btn");
  const toastEl = document.getElementById("admin-toast");

  let toastTimer = null;

  const showToast = (msg, isError = false) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.className = isError ? "admin-toast admin-toast--error" : "admin-toast";
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  };

  const escapeHtml = (val) =>
    String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });

  // ------------------------------------------------------------------------
  // 1. Auth Gate
  // ------------------------------------------------------------------------
  const unlockDashboard = async () => {
    authGate.hidden = true;
    dashboard.hidden = false;
    try { await Supabase.loadMessages(); }
    catch (error) { showToast(`Could not load inbox: ${error.message}`, true); }
    renderAllAdminSections();
  };

  const lockDashboard = () => {
    sessionStorage.removeItem(SESSION_KEY);
    dashboard.hidden = true;
    authGate.hidden = false;
    loginEmailInput.value = "";
    loginInput.value = "";
    loginError.hidden = true;
  };

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginError.hidden = true;
    try {
      await Supabase.signIn(loginEmailInput.value.trim(), loginInput.value);
      sessionStorage.setItem(SESSION_KEY, "1");
      loginEmailInput.value = "";
      loginInput.value = "";
      await unlockDashboard();
    } catch (error) {
      loginInput.value = "";
      loginError.textContent = error.message || "Sign-in failed. Check your password and Supabase Auth setup.";
      loginError.hidden = false;
    }
  });

  logoutBtn.addEventListener("click", async () => {
    await Supabase.signOut();
    lockDashboard();
  });

  window.addEventListener("portfolio:sync-error", (event) => {
    showToast(`Supabase save failed: ${event.detail}`, true);
  });

  // ------------------------------------------------------------------------
  // 2. Tabs
  // ------------------------------------------------------------------------
  const tabs = document.querySelectorAll(".admin-tab");
  const panels = document.querySelectorAll(".admin-panel-section");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      panels.forEach((p) => {
        p.hidden = p.dataset.panel !== target;
      });
    });
  });

  // ------------------------------------------------------------------------
  // 3. Theme & Colors
  // ------------------------------------------------------------------------
  const presetsGrid = document.getElementById("theme-presets-grid");
  const primaryPicker = document.getElementById("theme-primary-picker");
  const primaryHex = document.getElementById("theme-primary-hex");
  const secondaryPicker = document.getElementById("theme-secondary-picker");
  const secondaryHex = document.getElementById("theme-secondary-hex");
  const saveThemeBtn = document.getElementById("save-theme-btn");

  const renderThemeTab = () => {
    const data = Store.getData();
    const theme = data.theme;

    presetsGrid.innerHTML = Object.values(Store.THEME_PRESETS)
      .map(
        (preset) => `
        <button
          type="button"
          class="preset-card ${theme.preset === preset.id ? "is-selected" : ""}"
          data-preset-id="${preset.id}"
        >
          <div class="preset-swatches">
            <span class="preset-swatch" style="background:${preset.bgPrimary}"></span>
            <span class="preset-swatch" style="background:${preset.primaryAccent}"></span>
            <span class="preset-swatch" style="background:${preset.secondaryAccent}"></span>
          </div>
          <span class="preset-name">${escapeHtml(preset.name)}</span>
        </button>
      `
      )
      .join("");

    primaryPicker.value = theme.primaryAccent;
    primaryHex.value = theme.primaryAccent;
    secondaryPicker.value = theme.secondaryAccent;
    secondaryHex.value = theme.secondaryAccent;
  };

  presetsGrid.addEventListener("click", (event) => {
    const card = event.target.closest(".preset-card");
    if (!card) return;
    const preset = Store.THEME_PRESETS[card.dataset.presetId];
    if (!preset) return;

    const data = Store.getData();
    data.theme = {
      preset: preset.id,
      primaryAccent: preset.primaryAccent,
      secondaryAccent: preset.secondaryAccent,
    };
    Store.saveData(data);
    renderThemeTab();
    showToast(`Applied "${preset.name}" theme`);
  });

  primaryPicker.addEventListener("input", () => (primaryHex.value = primaryPicker.value));
  secondaryPicker.addEventListener("input", () => (secondaryHex.value = secondaryPicker.value));

  saveThemeBtn.addEventListener("click", () => {
    const data = Store.getData();
    data.theme.primaryAccent = primaryHex.value.trim() || data.theme.primaryAccent;
    data.theme.secondaryAccent = secondaryHex.value.trim() || data.theme.secondaryAccent;
    Store.saveData(data);
    renderThemeTab();
    showToast("Custom theme colors saved!");
  });

  // ------------------------------------------------------------------------
  // 4. Projects Manager
  // ------------------------------------------------------------------------
  const projectForm = document.getElementById("project-editor-form");
  const projEditId = document.getElementById("proj-edit-id");
  const projTitle = document.getElementById("proj-title");
  const projCategory = document.getElementById("proj-category");
  const projStack = document.getElementById("proj-stack");
  const projGithub = document.getElementById("proj-github");
  const projSummary = document.getElementById("proj-summary");
  const projFeatures = document.getElementById("proj-features");
  const projThumbUrl = document.getElementById("proj-thumb-url");
  const projThumbFile = document.getElementById("proj-thumb-file");
  const projShowHome = document.getElementById("proj-show-home");
  const projCancelBtn = document.getElementById("proj-cancel-btn");
  const adminProjectsList = document.getElementById("admin-projects-list");

  const clearProjectForm = () => {
    projEditId.value = "";
    projectForm.reset();
    projShowHome.checked = true;
  };

  projThumbFile.addEventListener("change", async () => {
    const file = projThumbFile.files && projThumbFile.files[0];
    if (!file) return;
    try {
      projThumbUrl.value = await Supabase.uploadImage(file);
      showToast("Thumbnail uploaded to Supabase");
    } catch (error) { showToast(error.message, true); }
  });

  const renderProjectsTab = () => {
    const projects = Store.getData().projects;
    adminProjectsList.innerHTML = projects
      .map(
        (p, idx) => `
        <div class="item-row" data-id="${escapeHtml(p.id)}">
          <img src="${escapeHtml(p.thumbnail)}" alt="" class="preview-thumb" />
          <div class="item-row-info">
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.categoryLabel)} &bull; ${p.showOnHome !== false ? "Shown on Home" : "Projects Page Only"}</p>
          </div>
          <div class="item-row-actions">
            <button type="button" class="btn btn-ghost btn-xs" data-action="up" ${idx === 0 ? "disabled" : ""}>&uarr;</button>
            <button type="button" class="btn btn-ghost btn-xs" data-action="down" ${idx === projects.length - 1 ? "disabled" : ""}>&darr;</button>
            <button type="button" class="btn btn-secondary btn-xs" data-action="edit">Edit</button>
            <button type="button" class="btn btn-danger btn-xs" data-action="delete">Delete</button>
          </div>
        </div>
      `
      )
      .join("");
  };

  const resolveCategory = (rawCategory) => {
    const label = String(rawCategory || "").trim() || "Python & Databases";
    const lower = label.toLowerCase();
    if (lower === "python-db" || lower === "python & databases") {
      return { slug: "python-db", label: "Python & Databases" };
    }
    if (lower === "c-linux" || lower === "c & linux systems") {
      return { slug: "c-linux", label: "C & Linux Systems" };
    }
    const slug =
      lower
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "custom";
    return { slug, label };
  };

  projectForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Store.getData();
    const { slug: cat, label: categoryLabel } = resolveCategory(projCategory.value);
    const defaultThumb =
      cat === "c-linux"
        ? "assets/images/project-c-linux.svg"
        : "assets/images/project-python-db.svg";

    const projectObj = {
      id:
        projEditId.value ||
        projTitle.value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") +
          "-" +
          Date.now().toString().slice(-4),
      title: projTitle.value.trim(),
      category: cat,
      categoryLabel,
      thumbnail: projThumbUrl.value.trim() || defaultThumb,
      stack: projStack.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      summary: projSummary.value.trim(),
      features: projFeatures.value
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      githubUrl: projGithub.value.trim() || "https://github.com/fh-baloch-se",
      showOnHome: projShowHome.checked,
    };

    const existingIdx = data.projects.findIndex((p) => p.id === projEditId.value);
    if (existingIdx >= 0) {
      data.projects[existingIdx] = projectObj;
    } else {
      data.projects.push(projectObj);
    }

    Store.saveData(data);
    clearProjectForm();
    renderProjectsTab();
    showToast("Project saved!");
  });

  projCancelBtn.addEventListener("click", clearProjectForm);

  adminProjectsList.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    const row = btn.closest(".item-row");
    const id = row.dataset.id;
    const action = btn.dataset.action;

    const data = Store.getData();
    const idx = data.projects.findIndex((p) => p.id === id);
    if (idx < 0) return;

    if (action === "edit") {
      const p = data.projects[idx];
      projEditId.value = p.id;
      projTitle.value = p.title;
      projCategory.value = p.categoryLabel || p.category;
      projStack.value = p.stack.join(", ");
      projGithub.value = p.githubUrl;
      projSummary.value = p.summary;
      projFeatures.value = p.features.join("\n");
      projThumbUrl.value = p.thumbnail;
      projShowHome.checked = p.showOnHome !== false;
      projTitle.focus();
      return;
    }

    if (action === "delete") {
      data.projects.splice(idx, 1);
    } else if (action === "up" && idx > 0) {
      [data.projects[idx - 1], data.projects[idx]] = [data.projects[idx], data.projects[idx - 1]];
    } else if (action === "down" && idx < data.projects.length - 1) {
      [data.projects[idx + 1], data.projects[idx]] = [data.projects[idx], data.projects[idx + 1]];
    }

    Store.saveData(data);
    renderProjectsTab();
    showToast("Projects updated!");
  });

  // ------------------------------------------------------------------------
  // 5. About & Status
  // ------------------------------------------------------------------------
  const aboutForm = document.getElementById("about-editor-form");
  const aboutName = document.getElementById("about-name");
  const aboutRoleBadge = document.getElementById("about-role-badge");
  const aboutSemesterStatus = document.getElementById("about-semester-status");
  const aboutResumeUrl = document.getElementById("about-resume-url");
  const aboutHeadline = document.getElementById("about-headline");
  const aboutBio1 = document.getElementById("about-bio-1");
  const aboutBio2 = document.getElementById("about-bio-2");
  const aboutProfileUrl = document.getElementById("about-profile-url");
  const aboutProfileFile = document.getElementById("about-profile-file");

  aboutProfileFile.addEventListener("change", async () => {
    const file = aboutProfileFile.files && aboutProfileFile.files[0];
    if (!file) return;
    try {
      aboutProfileUrl.value = await Supabase.uploadImage(file);
      showToast("Profile image uploaded to Supabase");
    } catch (error) { showToast(error.message, true); }
  });

  const renderAboutTab = () => {
    const p = Store.getData().profile;
    aboutName.value = p.name;
    aboutRoleBadge.value = p.roleBadge;
    aboutSemesterStatus.value = p.semesterStatus;
    aboutResumeUrl.value = p.resumeUrl || "";
    aboutHeadline.value = p.headline;
    aboutBio1.value = p.bioParagraph1;
    aboutBio2.value = p.bioParagraph2;
    aboutProfileUrl.value = p.profileImage;
  };

  aboutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Store.getData();
    data.profile = {
      ...data.profile,
      name: aboutName.value.trim(),
      roleBadge: aboutRoleBadge.value.trim(),
      semesterStatus: aboutSemesterStatus.value.trim(),
      resumeUrl: aboutResumeUrl.value.trim(),
      headline: aboutHeadline.value.trim(),
      bioParagraph1: aboutBio1.value.trim(),
      bioParagraph2: aboutBio2.value.trim(),
      profileImage: aboutProfileUrl.value.trim() || "assets/images/profile-placeholder.svg",
    };
    Store.saveData(data);
    showToast("About & Status saved!");
  });

  // ------------------------------------------------------------------------
  // 6. Skills Manager
  // ------------------------------------------------------------------------
  const skillCatForm = document.getElementById("skill-category-form");
  const skillCatEditId = document.getElementById("skill-cat-edit-id");
  const skillCatTitle = document.getElementById("skill-cat-title");
  const skillCatAccent = document.getElementById("skill-cat-accent");
  const skillCatItems = document.getElementById("skill-cat-items");
  const skillCatCancel = document.getElementById("skill-cat-cancel");
  const adminSkillsList = document.getElementById("admin-skills-list");

  const learningForm = document.getElementById("learning-editor-form");
  const learningInputs = document.getElementById("admin-learning-inputs");
  const addLearningBtn = document.getElementById("add-learning-btn");

  const renderSkillsTab = () => {
    const skills = Store.getData().skills;
    adminSkillsList.innerHTML = skills.categories
      .map(
        (cat) => `
        <div class="item-row" data-id="${escapeHtml(cat.id)}">
          <div class="item-row-info">
            <h3>${escapeHtml(cat.title)}</h3>
            <p>${escapeHtml(cat.items.join(" • "))}</p>
          </div>
          <div class="item-row-actions">
            <button type="button" class="btn btn-secondary btn-xs" data-action="edit">Edit</button>
            <button type="button" class="btn btn-danger btn-xs" data-action="delete">Delete</button>
          </div>
        </div>
      `
      )
      .join("");

    learningInputs.innerHTML = skills.currentlyLearning
      .map(
        (item, idx) => `
        <div class="item-row learning-edit-row" style="align-items: flex-start">
          <div class="admin-stack" style="flex: 1">
            <div class="field">
              <label>Topic ${idx + 1} Title</label>
              <input type="text" class="input learning-title-input" value="${escapeHtml(item.title)}" required />
            </div>
            <div class="field">
              <label>Description</label>
              <input type="text" class="input learning-desc-input" value="${escapeHtml(item.description)}" />
            </div>
          </div>
          <button type="button" class="btn btn-danger btn-xs remove-learning-btn">Remove</button>
        </div>
      `
      )
      .join("");
  };

  skillCatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Store.getData();
    const obj = {
      id: skillCatEditId.value || "cat-" + Date.now(),
      title: skillCatTitle.value.trim(),
      accent: skillCatAccent.value,
      items: skillCatItems.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const idx = data.skills.categories.findIndex((c) => c.id === skillCatEditId.value);
    if (idx >= 0) data.skills.categories[idx] = obj;
    else data.skills.categories.push(obj);

    Store.saveData(data);
    skillCatEditId.value = "";
    skillCatForm.reset();
    renderSkillsTab();
    showToast("Skill category saved!");
  });

  skillCatCancel.addEventListener("click", () => {
    skillCatEditId.value = "";
    skillCatForm.reset();
  });

  adminSkillsList.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.closest(".item-row").dataset.id;
    const data = Store.getData();
    const idx = data.skills.categories.findIndex((c) => c.id === id);
    if (idx < 0) return;

    if (btn.dataset.action === "edit") {
      const cat = data.skills.categories[idx];
      skillCatEditId.value = cat.id;
      skillCatTitle.value = cat.title;
      skillCatAccent.value = cat.accent || "orange";
      skillCatItems.value = cat.items.join(", ");
      skillCatTitle.focus();
      return;
    }

    data.skills.categories.splice(idx, 1);
    Store.saveData(data);
    renderSkillsTab();
    showToast("Skill category removed!");
  });

  addLearningBtn.addEventListener("click", () => {
    const row = document.createElement("div");
    row.className = "item-row learning-edit-row";
    row.style.alignItems = "flex-start";
    row.innerHTML = `
      <div class="admin-stack" style="flex: 1">
        <div class="field">
          <label>New Topic Title</label>
          <input type="text" class="input learning-title-input" required />
        </div>
        <div class="field">
          <label>Description</label>
          <input type="text" class="input learning-desc-input" />
        </div>
      </div>
      <button type="button" class="btn btn-danger btn-xs remove-learning-btn">Remove</button>
    `;
    learningInputs.appendChild(row);
  });

  learningInputs.addEventListener("click", (event) => {
    if (event.target.classList.contains("remove-learning-btn")) {
      event.target.closest(".learning-edit-row").remove();
    }
  });

  learningForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const rows = learningInputs.querySelectorAll(".learning-edit-row");
    const nextLearning = Array.from(rows)
      .map((row, i) => ({
        id: "learn-" + i,
        title: row.querySelector(".learning-title-input").value.trim(),
        description: row.querySelector(".learning-desc-input").value.trim(),
      }))
      .filter((item) => item.title);

    const data = Store.getData();
    data.skills.currentlyLearning = nextLearning;
    Store.saveData(data);
    renderSkillsTab();
    showToast("Currently Learning updated!");
  });

  // ------------------------------------------------------------------------
  // 7. Education & Certificates
  // ------------------------------------------------------------------------
  const eduForm = document.getElementById("edu-formal-form");
  const eduEditId = document.getElementById("edu-edit-id");
  const eduTitle = document.getElementById("edu-title");
  const eduInstitution = document.getElementById("edu-institution");
  const eduPeriod = document.getElementById("edu-period");
  const eduStatus = document.getElementById("edu-status");
  const eduDesc = document.getElementById("edu-desc");
  const eduCancelBtn = document.getElementById("edu-cancel-btn");
  const adminEduList = document.getElementById("admin-edu-list");

  const certForm = document.getElementById("cert-form");
  const certEditId = document.getElementById("cert-edit-id");
  const certProvider = document.getElementById("cert-provider");
  const certTitle = document.getElementById("cert-title");
  const certDate = document.getElementById("cert-date");
  const certStatus = document.getElementById("cert-status");
  const certCancelBtn = document.getElementById("cert-cancel-btn");
  const adminCertsList = document.getElementById("admin-certs-list");

  const renderEducationTab = () => {
    const edu = Store.getData().education;
    adminEduList.innerHTML = edu.formal
      .map(
        (item) => `
        <div class="item-row" data-id="${escapeHtml(item.id)}">
          <div class="item-row-info">
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.institution)} &bull; ${escapeHtml(item.period)} ${item.status ? "(" + escapeHtml(item.status) + ")" : ""}</p>
          </div>
          <div class="item-row-actions">
            <button type="button" class="btn btn-secondary btn-xs" data-action="edit">Edit</button>
            <button type="button" class="btn btn-danger btn-xs" data-action="delete">Delete</button>
          </div>
        </div>
      `
      )
      .join("");

    adminCertsList.innerHTML = edu.certificates
      .map(
        (cert) => `
        <div class="item-row" data-id="${escapeHtml(cert.id)}">
          <div class="item-row-info">
            <h3>${escapeHtml(cert.title)}</h3>
            <p>${escapeHtml(cert.provider)} &bull; ${escapeHtml(cert.date)} (${escapeHtml(cert.status)})</p>
          </div>
          <div class="item-row-actions">
            <button type="button" class="btn btn-secondary btn-xs" data-action="edit">Edit</button>
            <button type="button" class="btn btn-danger btn-xs" data-action="delete">Delete</button>
          </div>
        </div>
      `
      )
      .join("");
  };

  eduForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Store.getData();
    const obj = {
      id: eduEditId.value || "edu-" + Date.now(),
      title: eduTitle.value.trim(),
      institution: eduInstitution.value.trim(),
      period: eduPeriod.value.trim(),
      status: eduStatus.value.trim(),
      description: eduDesc.value.trim(),
      accent: "orange",
    };
    const idx = data.education.formal.findIndex((e) => e.id === eduEditId.value);
    if (idx >= 0) data.education.formal[idx] = obj;
    else data.education.formal.push(obj);

    Store.saveData(data);
    eduEditId.value = "";
    eduForm.reset();
    renderEducationTab();
    showToast("Education entry saved!");
  });

  eduCancelBtn.addEventListener("click", () => {
    eduEditId.value = "";
    eduForm.reset();
  });

  adminEduList.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.closest(".item-row").dataset.id;
    const data = Store.getData();
    const idx = data.education.formal.findIndex((e) => e.id === id);
    if (idx < 0) return;

    if (btn.dataset.action === "edit") {
      const e = data.education.formal[idx];
      eduEditId.value = e.id;
      eduTitle.value = e.title;
      eduInstitution.value = e.institution;
      eduPeriod.value = e.period;
      eduStatus.value = e.status || "";
      eduDesc.value = e.description || "";
      return;
    }

    data.education.formal.splice(idx, 1);
    Store.saveData(data);
    renderEducationTab();
    showToast("Education entry deleted!");
  });

  certForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Store.getData();
    const obj = {
      id: certEditId.value || "cert-" + Date.now(),
      provider: certProvider.value.trim(),
      title: certTitle.value.trim(),
      date: certDate.value.trim() || "Completed",
      status: certStatus.value.trim() || "Verified",
    };
    const idx = data.education.certificates.findIndex((c) => c.id === certEditId.value);
    if (idx >= 0) data.education.certificates[idx] = obj;
    else data.education.certificates.push(obj);

    Store.saveData(data);
    certEditId.value = "";
    certForm.reset();
    renderEducationTab();
    showToast("Certificate saved!");
  });

  certCancelBtn.addEventListener("click", () => {
    certEditId.value = "";
    certForm.reset();
  });

  adminCertsList.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.closest(".item-row").dataset.id;
    const data = Store.getData();
    const idx = data.education.certificates.findIndex((c) => c.id === id);
    if (idx < 0) return;

    if (btn.dataset.action === "edit") {
      const c = data.education.certificates[idx];
      certEditId.value = c.id;
      certProvider.value = c.provider;
      certTitle.value = c.title;
      certDate.value = c.date || "";
      certStatus.value = c.status || "";
      return;
    }

    data.education.certificates.splice(idx, 1);
    Store.saveData(data);
    renderEducationTab();
    showToast("Certificate deleted!");
  });

  // ------------------------------------------------------------------------
  // 8. Contact & Social Links
  // ------------------------------------------------------------------------
  const contactLinkForm = document.getElementById("contact-link-form");
  const cEditId = document.getElementById("c-edit-id");
  const cLabel = document.getElementById("c-label");
  const cIcon = document.getElementById("c-icon");
  const cValue = document.getElementById("c-value");
  const cUrl = document.getElementById("c-url");
  const cCancelBtn = document.getElementById("c-cancel-btn");
  const adminContactsList = document.getElementById("admin-contacts-list");

  const renderContactsTab = () => {
    const contacts = Store.getData().contacts;
    adminContactsList.innerHTML = contacts
      .map(
        (c) => `
        <div class="item-row" data-id="${escapeHtml(c.id)}">
          <div class="item-row-info">
            <h3>${escapeHtml(c.label)} (${escapeHtml(c.icon)})</h3>
            <p>${escapeHtml(c.value)} &rarr; ${escapeHtml(c.url)}</p>
          </div>
          <div class="item-row-actions">
            <button type="button" class="btn btn-secondary btn-xs" data-action="edit">Edit</button>
            <button type="button" class="btn btn-danger btn-xs" data-action="delete">Delete</button>
          </div>
        </div>
      `
      )
      .join("");
  };

  contactLinkForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Store.getData();
    const obj = {
      id: cEditId.value || "contact-" + Date.now(),
      label: cLabel.value.trim(),
      icon: cIcon.value,
      value: cValue.value.trim(),
      url: cUrl.value.trim(),
    };
    const idx = data.contacts.findIndex((c) => c.id === cEditId.value);
    if (idx >= 0) data.contacts[idx] = obj;
    else data.contacts.push(obj);

    Store.saveData(data);
    cEditId.value = "";
    contactLinkForm.reset();
    renderContactsTab();
    showToast("Contact link saved!");
  });

  cCancelBtn.addEventListener("click", () => {
    cEditId.value = "";
    contactLinkForm.reset();
  });

  adminContactsList.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.closest(".item-row").dataset.id;
    const data = Store.getData();
    const idx = data.contacts.findIndex((c) => c.id === id);
    if (idx < 0) return;

    if (btn.dataset.action === "edit") {
      const c = data.contacts[idx];
      cEditId.value = c.id;
      cLabel.value = c.label;
      cIcon.value = c.icon || "globe";
      cValue.value = c.value;
      cUrl.value = c.url;
      return;
    }

    data.contacts.splice(idx, 1);
    Store.saveData(data);
    renderContactsTab();
    showToast("Contact link deleted!");
  });

  // ------------------------------------------------------------------------
  // 8B. Contact Form Inbox (Messages)
  // ------------------------------------------------------------------------
  const adminMessagesList = document.getElementById("admin-messages-list");

  const renderMessagesTab = () => {
    if (!adminMessagesList) return;
    const messages = Store.getData().messages || [];
    if (!messages.length) {
      adminMessagesList.innerHTML = `<p style="color: var(--text-secondary); font-size: var(--text-sm)">No messages received yet.</p>`;
      return;
    }

    adminMessagesList.innerHTML = messages
      .map((m) => {
        const dateStr = m.timestamp ? new Date(m.timestamp).toLocaleString() : "";
        return `
        <div class="item-row" data-id="${escapeHtml(m.id)}" style="align-items: flex-start; ${m.read ? "opacity: 0.72;" : "border-color: var(--border-accent-orange);"}">
          <div class="item-row-info">
            <h3>${m.read ? "" : "[NEW] "}${escapeHtml(m.subject)}</h3>
            <p><strong>${escapeHtml(m.name)}</strong> (${escapeHtml(m.email)}) &bull; ${escapeHtml(dateStr)}</p>
            <p style="color: var(--text-primary); margin-top: 0.45rem; white-space: pre-wrap;">${escapeHtml(m.message)}</p>
          </div>
          <div class="item-row-actions">
            <button type="button" class="btn btn-secondary btn-xs" data-action="toggle-read">${m.read ? "Mark Unread" : "Mark Read"}</button>
            <button type="button" class="btn btn-danger btn-xs" data-action="delete">Delete</button>
          </div>
        </div>
      `;
      })
      .join("");
  };

  if (adminMessagesList) {
    adminMessagesList.addEventListener("click", async (event) => {
      const btn = event.target.closest("button[data-action]");
      if (!btn) return;
      const row = btn.closest(".item-row");
      if (!row) return;
      const id = row.dataset.id;
      const data = Store.getData();
      const idx = (data.messages || []).findIndex((m) => String(m.id) === id);
      if (idx < 0) return;
      btn.disabled = true;
      try {
        if (btn.dataset.action === "toggle-read") {
          const nextRead = !data.messages[idx].read;
          await Supabase.updateMessage(id, nextRead);
          await Supabase.loadMessages();
          renderMessagesTab();
          showToast(nextRead ? "Marked as read" : "Marked as unread");
          return;
        }
        if (btn.dataset.action === "delete") {
          await Supabase.deleteMessage(id);
          await Supabase.loadMessages();
          renderMessagesTab();
          showToast("Message deleted!");
        }
      } catch (error) {
        showToast(error.message || "Could not update this message.", true);
      } finally {
        if (btn.isConnected) btn.disabled = false;
      }
    });
  }

  // ------------------------------------------------------------------------
  // 8C. Custom Chat Assistant Q&A
  // ------------------------------------------------------------------------
  const faqForm = document.getElementById("faq-editor-form");
  const faqEditId = document.getElementById("faq-edit-id");
  const faqQuestion = document.getElementById("faq-question");
  const faqKeywords = document.getElementById("faq-keywords");
  const faqAnswer = document.getElementById("faq-answer");
  const faqCancelBtn = document.getElementById("faq-cancel-btn");
  const adminFaqList = document.getElementById("admin-faq-list");

  const renderFaqTab = () => {
    if (!adminFaqList) return;
    const faqs = Store.getData().customFaqs || [];
    if (!faqs.length) {
      adminFaqList.innerHTML = `<p style="color: var(--text-secondary); font-size: var(--text-sm)">No custom Q&amp;A entries added yet.</p>`;
      return;
    }

    adminFaqList.innerHTML = faqs
      .map(
        (f) => `
        <div class="item-row" data-id="${escapeHtml(f.id)}">
          <div class="item-row-info">
            <h3>${escapeHtml(f.question)}</h3>
            <p>Keywords: ${escapeHtml(f.keywords)}</p>
            <p style="color: var(--text-primary); margin-top: 0.3rem;">${escapeHtml(f.answer)}</p>
          </div>
          <div class="item-row-actions">
            <button type="button" class="btn btn-secondary btn-xs" data-action="edit">Edit</button>
            <button type="button" class="btn btn-danger btn-xs" data-action="delete">Delete</button>
          </div>
        </div>
      `
      )
      .join("");
  };

  if (faqForm) {
    faqForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Store.getData();
      if (!Array.isArray(data.customFaqs)) data.customFaqs = [];
      const obj = {
        id: faqEditId.value || "faq-" + Date.now(),
        question: faqQuestion.value.trim(),
        keywords: faqKeywords.value.trim(),
        answer: faqAnswer.value.trim(),
      };
      const idx = data.customFaqs.findIndex((f) => f.id === faqEditId.value);
      if (idx >= 0) data.customFaqs[idx] = obj;
      else data.customFaqs.push(obj);

      Store.saveData(data);
      faqEditId.value = "";
      faqForm.reset();
      renderFaqTab();
      showToast("Custom Q&A saved!");
    });

    faqCancelBtn.addEventListener("click", () => {
      faqEditId.value = "";
      faqForm.reset();
    });

    adminFaqList.addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-action]");
      if (!btn) return;
      const id = btn.closest(".item-row").dataset.id;
      const data = Store.getData();
      const idx = (data.customFaqs || []).findIndex((f) => f.id === id);
      if (idx < 0) return;

      if (btn.dataset.action === "edit") {
        const f = data.customFaqs[idx];
        faqEditId.value = f.id;
        faqQuestion.value = f.question;
        faqKeywords.value = f.keywords;
        faqAnswer.value = f.answer;
        return;
      }

      data.customFaqs.splice(idx, 1);
      Store.saveData(data);
      renderFaqTab();
      showToast("Custom Q&A deleted!");
    });
  }

  // ------------------------------------------------------------------------
  // 9. Backup, Reset & Change Password
  // ------------------------------------------------------------------------
  const exportBtn = document.getElementById("export-json-btn");
  const importInput = document.getElementById("import-json-input");
  const resetBtn = document.getElementById("reset-defaults-btn");
  const changePassForm = document.getElementById("change-password-form");

  exportBtn.addEventListener("click", () => {
    const data = Store.getData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio-data.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported portfolio-data.json");
  });

  importInput.addEventListener("change", () => {
    const file = importInput.files && importInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        Store.saveData(parsed);
        renderAllAdminSections();
        showToast("Backup imported successfully!");
      } catch {
        showToast("Invalid JSON backup file.", true);
      }
    };
    reader.readAsText(file);
    importInput.value = "";
  });

  resetBtn.addEventListener("click", () => {
    if (!window.confirm("Reset all portfolio content and theme colors back to defaults?")) return;
    Store.resetData();
    renderAllAdminSections();
    showToast("All data reset to defaults.");
  });

  changePassForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const p1 = document.getElementById("new-admin-pass").value;
    const p2 = document.getElementById("confirm-admin-pass").value;
    if (p1 !== p2) {
      showToast("Passwords do not match.", true);
      return;
    }
    try {
      await Supabase.updatePassword(p1);
      changePassForm.reset();
      showToast("Supabase admin password updated!");
    } catch (error) { showToast(error.message, true); }
  });

  const renderAllAdminSections = () => {
    renderThemeTab();
    renderProjectsTab();
    renderAboutTab();
    renderSkillsTab();
    renderEducationTab();
    renderContactsTab();
    renderMessagesTab();
    renderFaqTab();
  };

  if (sessionStorage.getItem(SESSION_KEY) === "1" && Supabase.isAdminAuthenticated()) {
    unlockDashboard();
  }
})();
