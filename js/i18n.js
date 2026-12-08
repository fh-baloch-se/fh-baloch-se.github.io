/* ==========================================================================
   Multi-Language Switcher — English, Urdu (اردو), German (Deutsch)
   ========================================================================== */

(() => {
  "use strict";

  const TRANSLATIONS = {
    en: {
      nav_home: "Home",
      nav_about: "About",
      nav_skills: "Skills",
      nav_projects: "Projects",
      nav_education: "Education",
      nav_contact: "Contact",
      nav_admin: "Admin Panel",
      footer_nav: "Navigation",
      footer_connect: "Connect",
      hero_cta_projects: "See My Projects",
      home_view_all: "View All Projects",
      home_cta_title: "Want to see more of my work or connect?",
      home_cta_sub:
        "Explore my GitHub repositories, check out my academic journey at IUB, or reach out directly.",
      home_cta_contact: "Contact Me",
      projects_title: "Selected Projects",
      projects_all: "All",
      projects_python: "Python & Databases",
      projects_c: "C & Linux Systems",
      contact_title: "Get in Touch",
      contact_sub: "Open to feedback, collaboration, and opportunities.",
      contact_send: "Send Message",
      chat_btn: "Ask about Fida",
      chat_title: "Portfolio Assistant",
      chat_sub: "Ask about projects, skills, or contact",
      chat_placeholder: "Ask a question...",
      chat_send: "Send",
    },
    ur: {
      nav_home: "ہوم",
      nav_about: "تعارف",
      nav_skills: "مہارتیں",
      nav_projects: "پروجیکٹس",
      nav_education: "تعلیم",
      nav_contact: "رابطہ",
      nav_admin: "ایڈمن پینل",
      footer_nav: "نیویگیشن",
      footer_connect: "رابطہ کریں",
      hero_cta_projects: "میرے پروجیکٹس دیکھیں",
      home_view_all: "تمام پروجیکٹس دیکھیں",
      home_cta_title: "مزید کام دیکھنا یا رابطہ کرنا چاہتے ہیں؟",
      home_cta_sub:
        "میرے گٹ ہب ریپوزٹریز دیکھیں، IUB میں تعلیمی سفر جانیں، یا براہِ راست رابطہ کریں۔",
      home_cta_contact: "مجھ سے رابطہ کریں",
      projects_title: "منتخب پروجیکٹس",
      projects_all: "تمام",
      projects_python: "پائتھون اور ڈیٹابیس",
      projects_c: "سی اور لینکس سسٹمز",
      contact_title: "رابطہ کریں",
      contact_sub: "تجاویز، تعاون اور نئے مواقع کے لیے خوش آمدید۔",
      contact_send: "پیغام بھیجیں",
      chat_btn: "فدا کے بارے میں پوچھیں",
      chat_title: "پورٹ فولیو اسسٹنٹ",
      chat_sub: "پروجیکٹس، مہارتوں یا رابطے کے بارے میں پوچھیں",
      chat_placeholder: "سوال لکھیں...",
      chat_send: "بھیجیں",
    },
    de: {
      nav_home: "Startseite",
      nav_about: "Über mich",
      nav_skills: "Fähigkeiten",
      nav_projects: "Projekte",
      nav_education: "Ausbildung",
      nav_contact: "Kontakt",
      nav_admin: "Admin-Bereich",
      footer_nav: "Navigation",
      footer_connect: "Verbinden",
      hero_cta_projects: "Projekte ansehen",
      home_view_all: "Alle Projekte ansehen",
      home_cta_title: "Möchten Sie mehr sehen oder Kontakt aufnehmen?",
      home_cta_sub:
        "Entdecken Sie meine GitHub-Repositories, meinen Studienweg an der IUB oder schreiben Sie mir direkt.",
      home_cta_contact: "Kontakt aufnehmen",
      projects_title: "Ausgewählte Projekte",
      projects_all: "Alle",
      projects_python: "Python & Datenbanken",
      projects_c: "C & Linux-Systeme",
      contact_title: "Kontakt aufnehmen",
      contact_sub: "Offen für Feedback, Zusammenarbeit und neue Chancen.",
      contact_send: "Nachricht senden",
      chat_btn: "Frag über Fida",
      chat_title: "Portfolio-Assistent",
      chat_sub: "Fragen zu Projekten, Skills oder Kontakt",
      chat_placeholder: "Frage stellen...",
      chat_send: "Senden",
    },
  };

  const applyLanguage = (lang) => {
    const code = TRANSLATIONS[lang] ? lang : "en";
    const dict = TRANSLATIONS[code];

    document.documentElement.lang = code;
    const mainEl = document.querySelector("main");
    if (mainEl) {
      mainEl.dir = code === "ur" ? "rtl" : "ltr";
    }

    // Translate navbar links by href
    const navMap = {
      "index.html": "nav_home",
      "about.html": "nav_about",
      "skills.html": "nav_skills",
      "projects.html": "nav_projects",
      "education.html": "nav_education",
      "contact.html": "nav_contact",
      "admin.html": "nav_admin",
    };

    document.querySelectorAll(".nav-menu .nav-link, .footer-links a").forEach((link) => {
      const href = link.getAttribute("href");
      const key = navMap[href];
      if (key && dict[key]) {
        link.textContent = dict[key];
      }
    });

    // Translate elements with explicit data-i18n attributes
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });

    window.dispatchEvent(new CustomEvent("portfolio:langChanged", { detail: code }));
  };

  const injectLanguageSwitcher = () => {
    const nav = document.getElementById("primary-nav");
    if (!nav || nav.querySelector(".lang-switcher")) return;

    const currentLang = (window.PortfolioStore && window.PortfolioStore.getData().language) || "en";

    const wrapper = document.createElement("div");
    wrapper.className = "lang-switcher";
    wrapper.innerHTML = `
      <select class="lang-select" aria-label="Select language">
        <option value="en">EN</option>
        <option value="ur">اردو (UR)</option>
        <option value="de">DE</option>
        <option value="gtranslate">Google Translate ↗</option>
      </select>
    `;

    const select = wrapper.querySelector("select");
    select.value = TRANSLATIONS[currentLang] ? currentLang : "en";

    select.addEventListener("change", () => {
      const val = select.value;
      const fallbackLang =
        (window.PortfolioStore && window.PortfolioStore.getData().language) || "en";

      if (val === "gtranslate") {
        const isLocalFile = window.location.protocol === "file:";
        const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;

        if (isOffline || isLocalFile) {
          window.alert(
            isOffline
              ? "You appear to be offline. Local EN / اردو / DE translations continue to work without internet."
              : "Google Translate requires a live http(s) URL. Use EN / اردو / DE for local offline preview."
          );
          select.value = fallbackLang;
          return;
        }

        const currentUrl = encodeURIComponent(window.location.href);
        window.open(
          `https://translate.google.com/translate?sl=en&tl=auto&u=${currentUrl}`,
          "_blank",
          "noopener,noreferrer"
        );
        select.value = fallbackLang;
        return;
      }

      try {
        if (window.PortfolioStore) {
          const data = window.PortfolioStore.getData();
          data.language = val;
          window.PortfolioStore.saveData(data);
        }
      } catch {
        // Ignore storage errors in restricted local contexts; still apply translation
      }
      applyLanguage(val);
    });

    nav.appendChild(wrapper);
    applyLanguage(select.value);
  };

  window.PortfolioI18n = {
    TRANSLATIONS,
    applyLanguage,
  };

  document.addEventListener("DOMContentLoaded", injectLanguageSwitcher);
})();
