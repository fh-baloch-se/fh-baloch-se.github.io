/* ==========================================================================
   Central Portfolio Store (localStorage + Theme Presets)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "fida_portfolio_data_v1";

  const THEME_PRESETS = {
    "charcoal-orange": {
      id: "charcoal-orange",
      name: "Charcoal & Glowing Orange",
      bgPrimary: "#0c0e12",
      bgSecondary: "#12151c",
      bgSurface: "#171b24",
      primaryAccent: "#ff6b2b",
      secondaryAccent: "#2d8cff",
    },
    "midnight-blue": {
      id: "midnight-blue",
      name: "Midnight Electric Blue",
      bgPrimary: "#090d16",
      bgSecondary: "#0f1524",
      bgSurface: "#151d30",
      primaryAccent: "#2d8cff",
      secondaryAccent: "#38bdf8",
    },
    "matrix-emerald": {
      id: "matrix-emerald",
      name: "Matrix Emerald",
      bgPrimary: "#09100e",
      bgSecondary: "#0f1916",
      bgSurface: "#14221d",
      primaryAccent: "#10b981",
      secondaryAccent: "#22d3ee",
    },
    "cyber-purple": {
      id: "cyber-purple",
      name: "Cyber Purple",
      bgPrimary: "#0d0a14",
      bgSecondary: "#151021",
      bgSurface: "#1c162b",
      primaryAccent: "#a855f7",
      secondaryAccent: "#ec4899",
    },
  };

  const DEFAULT_DATA = {
    theme: {
      preset: "charcoal-orange",
      primaryAccent: "#ff6b2b",
      secondaryAccent: "#2d8cff",
    },
    profile: {
      name: "Fida Hussain",
      roleBadge: "BS Software Engineering Student • IUB",
      semesterStatus: "5th Semester BS-SE Student",
      headline:
        "Software Engineering student at IUB. I build database-backed Python applications and study how operating systems work in C.",
      bioParagraph1:
        "I am a fifth-semester BS Software Engineering student at The Islamia University of Bahawalpur (IUB), Department of Software Engineering, Faculty of Computing. I have hands-on experience in Python backend logic, relational database design in Oracle SQL, and system-level programming in C on Linux.",
      bioParagraph2:
        "I focus on building practical, real-world software, from a forensic case-management system that links four database tables to terminal and desktop applications, and I publish and document my work on GitHub. I am currently strengthening my skills in Data Structures, Operating Systems, and algorithmic problem-solving.",
      profileImage: "assets/images/profile-placeholder.svg",
      resumeUrl: "",
      githubHandle: "@fh-baloch-se",
    },
    projects: [
      {
        id: "digital-forensics",
        title: "Digital Forensics and Evidence Link System",
        category: "python-db",
        categoryLabel: "Python & Databases",
        thumbnail: "assets/images/project-python-db.svg",
        stack: [
          "Python",
          "Oracle Database 10g",
          "SQL Developer",
          "cx_Oracle",
          "CustomTkinter",
        ],
        summary:
          "Sole developer. Designed the 4-table Oracle SQL schema, SQL queries, Python backend, and CLI application. Centralized criminal-investigation database application linking crime scenes, suspects, physical evidence, and interview statements through relational foreign keys.",
        features: [
          "4 linked tables with primary/foreign key integrity.",
          "Smart search by suspect name, CNIC, attire, or scar mark plus full 4-table joined case report.",
          "Add/update/delete without breaking foreign keys, case status, priority levels, and summary stats.",
          "Terminal menu app and CustomTkinter desktop GUI running on the same database.",
        ],
        githubUrl: "https://github.com/fh-baloch-se",
        showOnHome: true,
      },
      {
        id: "os-labs",
        title: "Operating Systems Labs",
        category: "c-linux",
        categoryLabel: "C & Linux Systems",
        thumbnail: "assets/images/project-c-linux.svg",
        stack: ["C", "Ubuntu Linux", "GCC", "Bash"],
        summary:
          "Three labs with code, screenshots, and short explanations in one repository.",
        features: [
          "Lab 01: Linux commands (13 terminal commands such as mkdir, cp, mv, rm, and output redirection).",
          "Lab 02: System calls (4 programs using open, read, write, lseek, and close).",
          "Lab 03: Process creation and management (6 programs on fork, exec, wait, zombie, and orphan processes).",
        ],
        githubUrl: "https://github.com/fh-baloch-se",
        showOnHome: true,
      },
      {
        id: "restaurant-management",
        title: "Restaurant Management System",
        category: "python-db",
        categoryLabel: "Python & Databases",
        thumbnail: "assets/images/project-python-db.svg",
        stack: ["Python 3", "Terminal Application", "1st Semester Project"],
        summary:
          "Terminal-based restaurant ordering system handling customer signup and login, order taking, and automatic bill calculation with a discount offer.",
        features: [
          "Account creation and login with password check.",
          "Menu with prices and clear message for unavailable items.",
          "Automatic bill total with a 20% discount when the bill reaches Rs. 1000.",
        ],
        githubUrl: "https://github.com/fh-baloch-se",
        showOnHome: true,
      },
    ],
    skills: {
      categories: [
        {
          id: "languages",
          title: "Programming Languages",
          accent: "orange",
          items: ["Python", "C", "C++", "SQL", "Assembly (x86/ARM basics)"],
        },
        {
          id: "database-backend",
          title: "Database and Backend",
          accent: "blue",
          items: [
            "Oracle Database 10g Express Edition",
            "Oracle SQL Developer",
            "cx_Oracle / python-oracledb",
            "Relational Schema Design",
            "ERD Modeling",
            "SQL Joins and Constraints",
          ],
        },
        {
          id: "os-tools",
          title: "Operating Systems and Tools",
          accent: "blue",
          items: [
            "Ubuntu Linux",
            "Windows",
            "Git and GitHub",
            "VS Code",
            "PyCharm",
            "MinGW-w64",
            "CustomTkinter",
          ],
        },
        {
          id: "core-cs",
          title: "Core CS Concepts",
          accent: "orange",
          items: [
            "Data Structures and Algorithms",
            "Operating Systems (Process Control and File I/O)",
            "Theory of Automata",
            "Software Requirements Engineering (IEEE 830)",
          ],
        },
      ],
      currentlyLearning: [
        {
          id: "learn-os",
          title: "Operating Systems (Process Control and CPU Scheduling)",
          description:
            "Deepening practical understanding of process lifecycles, system calls, and scheduling behavior.",
        },
        {
          id: "learn-dsa",
          title: "Data Structures and Algorithms (C, C++, Python)",
          description:
            "Practicing core data structures and algorithmic problem-solving across C, C++, and Python.",
        },
      ],
    },
    education: {
      formal: [
        {
          id: "bs-se",
          title: "BS in Software Engineering",
          institution: "The Islamia University of Bahawalpur (IUB)",
          period: "2024 – 2028",
          status: "5th Semester",
          description:
            "Department of Software Engineering, Faculty of Computing",
          accent: "orange",
        },
        {
          id: "dit",
          title: "Diploma in Information Technology (DIT) and Office Management",
          institution: "Trade Testing Board Balochistan",
          period: "Diploma",
          status: "Completed",
          description: "Foundational IT, computing, and office management training.",
          accent: "blue",
        },
      ],
      certificates: [
        {
          id: "cert-1",
          provider: "Coursera",
          title: "Crash Course on Python",
          date: "Completed",
          status: "Verified",
        },
        {
          id: "cert-2",
          provider: "Coursera",
          title: "Using Python to Interact with the Operating System",
          date: "Completed",
          status: "Verified",
        },
        {
          id: "cert-3",
          provider: "Coursera",
          title: "How to Design FB and IG Stories Using Canva",
          date: "Completed",
          status: "Verified",
        },
        {
          id: "cert-4",
          provider: "DigiSkills.pk",
          title: "AI using Python",
          date: "Completed",
          status: "Certified",
        },
        {
          id: "cert-5",
          provider: "DigiSkills.pk",
          title: "WordPress",
          date: "Completed",
          status: "Certified",
        },
        {
          id: "cert-6",
          provider: "DigiSkills.pk",
          title: "Freelancing",
          date: "Completed",
          status: "Certified",
        },
        {
          id: "cert-7",
          provider: "DigiSkills.pk",
          title: "Graphic Design",
          date: "Completed",
          status: "Certified",
        },
        {
          id: "cert-8",
          provider: "DigiSkills.pk",
          title: "Virtual Assistant",
          date: "Completed",
          status: "Certified",
        },
        {
          id: "cert-9",
          provider: "DigiSkills.pk",
          title: "ICT4All",
          date: "Completed",
          status: "Certified",
        },
      ],
    },
    contacts: [
      {
        id: "contact-email",
        label: "Email",
        value: "itzberlin18@gmail.com",
        url: "mailto:itzberlin18@gmail.com",
        icon: "email",
      },
      {
        id: "contact-github",
        label: "GitHub",
        value: "github.com/fh-baloch-se",
        url: "https://github.com/fh-baloch-se",
        icon: "github",
      },
    ],
    messages: [],
    customFaqs: [],
    language: "en",
  };

  const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

  const mergeWithDefaults = (saved) => {
    const base = deepClone(DEFAULT_DATA);
    if (!saved || typeof saved !== "object") return base;
    const safeSaved = { ...saved };
    delete safeSaved.auth;

    return {
      ...base,
      ...safeSaved,
      theme: { ...base.theme, ...(safeSaved.theme || {}) },
      profile: { ...base.profile, ...(safeSaved.profile || {}) },
      projects: Array.isArray(safeSaved.projects) ? safeSaved.projects : base.projects,
      skills: {
        categories:
          safeSaved.skills && Array.isArray(safeSaved.skills.categories)
            ? safeSaved.skills.categories
            : base.skills.categories,
        currentlyLearning:
          safeSaved.skills && Array.isArray(safeSaved.skills.currentlyLearning)
            ? safeSaved.skills.currentlyLearning
            : base.skills.currentlyLearning,
      },
      education: {
        formal:
          safeSaved.education && Array.isArray(safeSaved.education.formal)
            ? safeSaved.education.formal
            : base.education.formal,
        certificates:
          safeSaved.education && Array.isArray(safeSaved.education.certificates)
            ? safeSaved.education.certificates
            : base.education.certificates,
      },
      contacts: Array.isArray(safeSaved.contacts) ? safeSaved.contacts : base.contacts,
      messages: Array.isArray(safeSaved.messages) ? safeSaved.messages : base.messages,
      customFaqs: Array.isArray(safeSaved.customFaqs) ? safeSaved.customFaqs : base.customFaqs,
    };
  };

  const getData = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_DATA);
      const stored = JSON.parse(raw);
      const merged = mergeWithDefaults(stored);
      if (stored && typeof stored === "object" && Object.prototype.hasOwnProperty.call(stored, "auth")) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
      return merged;
    } catch {
      return deepClone(DEFAULT_DATA);
    }
  };

  const saveData = (nextData) => {
    const merged = mergeWithDefaults(nextData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    applyTheme(merged.theme);
    window.dispatchEvent(new CustomEvent("portfolio:updated", { detail: merged }));
    return merged;
  };

  const resetData = () => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = deepClone(DEFAULT_DATA);
    applyTheme(fresh.theme);
    window.dispatchEvent(new CustomEvent("portfolio:updated", { detail: fresh }));
    return fresh;
  };

  const hexToRgb = (hex) => {
    const clean = String(hex || "").replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 255, g: 107, b: 43 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  };

  const applyTheme = (themeArg) => {
    const data = themeArg ? { theme: themeArg } : getData();
    const theme = data.theme || DEFAULT_DATA.theme;
    const preset = THEME_PRESETS[theme.preset] || THEME_PRESETS["charcoal-orange"];
    const primary = theme.primaryAccent || preset.primaryAccent;
    const secondary = theme.secondaryAccent || preset.secondaryAccent;

    const pRgb = hexToRgb(primary);
    const sRgb = hexToRgb(secondary);
    const root = document.documentElement.style;

    root.setProperty("--bg-primary", preset.bgPrimary);
    root.setProperty("--bg-secondary", preset.bgSecondary);
    root.setProperty("--bg-surface", preset.bgSurface);

    root.setProperty("--accent-orange", primary);
    root.setProperty("--accent-orange-bright", primary);
    root.setProperty(
      "--accent-orange-glow",
      `rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.24)`
    );
    root.setProperty(
      "--border-accent-orange",
      `rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.38)`
    );
    root.setProperty(
      "--shadow-glow-orange",
      `0 0 28px rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.28)`
    );

    root.setProperty("--accent-blue", secondary);
    root.setProperty("--accent-blue-bright", secondary);
    root.setProperty(
      "--accent-blue-glow",
      `rgba(${sRgb.r}, ${sRgb.g}, ${sRgb.b}, 0.22)`
    );
    root.setProperty(
      "--border-accent-blue",
      `rgba(${sRgb.r}, ${sRgb.g}, ${sRgb.b}, 0.38)`
    );
    root.setProperty(
      "--shadow-glow-blue",
      `0 0 28px rgba(${sRgb.r}, ${sRgb.g}, ${sRgb.b}, 0.24)`
    );
  };

  // Pure-JS SHA-256 fallback so hashing also works on file:// origins
  const sha256Fallback = (ascii) => {
    const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;

    let hash = (sha256Fallback.h = sha256Fallback.h || []);
    let k = (sha256Fallback.k = sha256Fallback.k || []);
    let primeCounter = k.length;

    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      if (j >> 8) return "";
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash;
      hash = hash.slice(0, 8);

      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }

      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }

    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : "") + b.toString(16);
      }
    }
    return result;
  };

  const sha256 = async (text) => {
    const value = String(text || "");
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const encoded = new TextEncoder().encode(value);
        const buffer = await window.crypto.subtle.digest("SHA-256", encoded);
        return Array.from(new Uint8Array(buffer))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      } catch {
        // Fallback below
      }
    }
    return sha256Fallback(unescape(encodeURIComponent(value)));
  };

  window.PortfolioStore = {
    STORAGE_KEY,
    THEME_PRESETS,
    DEFAULT_DATA,
    getData,
    saveData,
    resetData,
    applyTheme,
    sha256,
  };

  // Apply theme immediately to avoid flash of default colors
  applyTheme();
})();
