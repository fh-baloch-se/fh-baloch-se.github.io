/* ==========================================================================
   Smart Portfolio Chat Assistant — Live Data Lookup (No External API Needed)
   ========================================================================== */

(() => {
  "use strict";

  const buildReply = (query) => {
    const q = String(query || "").toLowerCase().trim();
    const data = window.PortfolioStore ? window.PortfolioStore.getData() : null;
    if (!data) {
      return "Portfolio data is loading. Please try again in a moment.";
    }

    // 1. Check custom Q&A entries configured in Admin Panel
    if (Array.isArray(data.customFaqs) && data.customFaqs.length) {
      const matchedFaq = data.customFaqs.find((faq) => {
        const kwList = String(faq.keywords || "")
          .split(",")
          .map((k) => k.trim().toLowerCase())
          .filter(Boolean);
        const qText = String(faq.question || "").toLowerCase();
        return kwList.some((kw) => q.includes(kw)) || (qText && q.includes(qText));
      });
      if (matchedFaq) {
        return matchedFaq.answer;
      }
    }

    if (/^(hi|hello|hey|salam|assalam)/.test(q)) {
      return `Hello! Ask me about ${data.profile.name}'s Projects, Skills, Education, Current Status, or Contact details.`;
    }

    if (/project|work|forensic|restaurant|lab|github|repo/.test(q)) {
      const list = data.projects
        .map((p, idx) => `${idx + 1}. ${p.title} (${p.stack.slice(0, 3).join(", ")})`)
        .join("\n");
      return `Fida has ${data.projects.length} featured projects:\n${list}\n\nVisit the Projects page to inspect full features and GitHub links.`;
    }

    if (/skill|tech|stack|python|oracle|sql|linux|c\+\+|learning/.test(q)) {
      const cats = data.skills.categories
        .map((c) => `• ${c.title}: ${c.items.slice(0, 4).join(", ")}`)
        .join("\n");
      const learning = data.skills.currentlyLearning
        .map((l) => l.title)
        .join(" & ");
      return `Technical Skills:\n${cats}\n\nCurrently learning: ${learning}.`;
    }

    if (/edu|degree|iub|university|cert|coursera|digiskills|diploma/.test(q)) {
      const formal = data.education.formal
        .map((e) => `• ${e.title} — ${e.institution} (${e.period})`)
        .join("\n");
      return `Education:\n${formal}\n\nPlus ${data.education.certificates.length} certifications across Coursera and DigiSkills.pk.`;
    }

    if (/contact|email|whatsapp|linkedin|reach|hire|message/.test(q)) {
      const contacts = data.contacts
        .map((c) => `• ${c.label}: ${c.value}`)
        .join("\n");
      return `You can reach ${data.profile.name} via:\n${contacts}\n\nOr use the Contact page form directly.`;
    }

    if (/status|semester|about|who is fida|bio/.test(q)) {
      return `${data.profile.name} — ${data.profile.semesterStatus} (${data.profile.roleBadge}).\n\n${data.profile.headline}`;
    }

    return "That information isn't listed in Fida's portfolio data. You can ask about Projects, Skills, Education, Current Status, or Contact details — or send a message via the Contact page.";
  };

  const initChatWidget = () => {
    if (document.querySelector(".chat-widget")) return;

    const widget = document.createElement("div");
    widget.className = "chat-widget";
    widget.innerHTML = `
      <div class="chat-panel" id="chat-panel" role="dialog" aria-label="Portfolio Chat Assistant" hidden>
        <div class="chat-header">
          <div class="chat-header-info">
            <span class="chat-status-dot" aria-hidden="true"></span>
            <div>
              <div class="chat-header-title" data-i18n="chat_title">Portfolio Assistant</div>
              <div class="chat-header-sub" data-i18n="chat_sub">Ask about projects, skills, or contact</div>
            </div>
          </div>
          <button type="button" class="chat-close-btn" id="chat-close-btn" aria-label="Close chat">
            &times;
          </button>
        </div>

        <div class="chat-messages" id="chat-messages">
          <div class="chat-msg chat-msg--bot">
            Assalam-o-Alaikum! Ask me anything about Fida Hussain's projects, skills, education, or contact details.
          </div>
        </div>

        <div class="chat-chips">
          <button type="button" class="chat-chip" data-query="projects">Projects</button>
          <button type="button" class="chat-chip" data-query="skills">Skills</button>
          <button type="button" class="chat-chip" data-query="education">Education</button>
          <button type="button" class="chat-chip" data-query="status">Status</button>
          <button type="button" class="chat-chip" data-query="contact">Contact</button>
        </div>

        <form class="chat-form" id="chat-form">
          <input
            type="text"
            class="chat-input"
            id="chat-input"
            placeholder="Ask a question..."
            data-i18n-placeholder="chat_placeholder"
            autocomplete="off"
          />
          <button type="submit" class="chat-send-btn" data-i18n="chat_send">Send</button>
        </form>
      </div>

      <button type="button" class="chat-toggle-btn" id="chat-toggle-btn" aria-expanded="false" aria-controls="chat-panel">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span data-i18n="chat_btn">Ask about Fida</span>
      </button>
    `;

    document.body.appendChild(widget);

    const panel = document.getElementById("chat-panel");
    const toggleBtn = document.getElementById("chat-toggle-btn");
    const closeBtn = document.getElementById("chat-close-btn");
    const messagesEl = document.getElementById("chat-messages");
    const formEl = document.getElementById("chat-form");
    const inputEl = document.getElementById("chat-input");

    const appendMsg = (text, sender) => {
      const bubble = document.createElement("div");
      bubble.className = `chat-msg chat-msg--${sender}`;
      bubble.textContent = text;
      messagesEl.appendChild(bubble);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    const handleQuestion = (question) => {
      const trimmed = question.trim();
      if (!trimmed) return;
      appendMsg(trimmed, "user");
      setTimeout(() => {
        appendMsg(buildReply(trimmed), "bot");
      }, 180);
    };

    toggleBtn.addEventListener("click", () => {
      const isHidden = panel.hasAttribute("hidden");
      if (isHidden) {
        panel.removeAttribute("hidden");
        toggleBtn.setAttribute("aria-expanded", "true");
        inputEl.focus();
      } else {
        panel.setAttribute("hidden", "");
        toggleBtn.setAttribute("aria-expanded", "false");
      }
    });

    closeBtn.addEventListener("click", () => {
      panel.setAttribute("hidden", "");
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.focus();
    });

    widget.querySelectorAll(".chat-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        handleQuestion(chip.textContent);
      });
    });

    formEl.addEventListener("submit", (event) => {
      event.preventDefault();
      const val = inputEl.value;
      inputEl.value = "";
      handleQuestion(val);
    });

    if (window.PortfolioI18n) {
      const lang = (window.PortfolioStore && window.PortfolioStore.getData().language) || "en";
      window.PortfolioI18n.applyLanguage(lang);
    }
  };

  document.addEventListener("DOMContentLoaded", initChatWidget);
})();
