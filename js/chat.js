/* Portfolio chat: Gemini AI with the admin-managed FAQ as a safe fallback. */
(() => {
  "use strict";
  const language = () => (window.PortfolioStore?.getData()?.language || "en").toLowerCase();
  const isUrdu = () => language().startsWith("ur");
  const normalize = (value) => String(value || "").toLocaleLowerCase().normalize("NFKC")
    .replace(/[؟?!.,،؛:()[\]{}<>"'`]/g, " ").replace(/\s+/g, " ").trim();
  const messages = {
    greeting: { en: "Assalam-o-Alaikum! What would you like to know about Fida?", ur: "السلام علیکم! آپ فدا کے بارے میں کیا جاننا چاہتے ہیں؟" },
    empty: { en: "No topics are added yet. Please use the Contact page to get in touch.", ur: "ابھی کوئی موضوع شامل نہیں کیا گیا۔ براہ کرم رابطہ صفحہ استعمال کریں۔" },
    fallback: { en: "I don't have an answer for that yet. Try another topic or reach out via the Contact page.", ur: "اس کا جواب ابھی میرے پاس نہیں ہے۔ کوئی اور موضوع آزمائیں یا رابطہ صفحہ استعمال کریں۔" },
    thinking: { en: "Thinking…", ur: "جواب تیار ہو رہا ہے…" },
    unavailable: { en: "AI is temporarily unavailable. I'll check the saved portfolio answers instead.", ur: "AI عارضی طور پر دستیاب نہیں۔ میں محفوظ شدہ جوابات دیکھتا ہوں۔" },
  };
  const text = (key) => isUrdu() ? messages[key].ur : messages[key].en;

  const buildFaqReply = (query) => {
    const data = window.PortfolioStore?.getData();
    const faqs = Array.isArray(data?.customFaqs) ? data.customFaqs : [];
    if (!faqs.length) return text("empty");
    const q = normalize(query);
    const terms = (value) => String(value || "").split(/[,،\n؛;]/).map(normalize).filter(Boolean);
    let best = null;
    let bestScore = 0;
    for (const faq of faqs) {
      const question = normalize(faq.question);
      let score = 0;
      for (const keyword of terms(faq.keywords)) {
        if (q === keyword) score = Math.max(score, 100 + keyword.length);
        else if (keyword.length > 1 && q.includes(keyword)) score = Math.max(score, 50 + keyword.length);
        else if (keyword.length > 1 && keyword.includes(q) && q.length > 3) score = Math.max(score, 20 + q.length);
      }
      if (question && q === question) score = Math.max(score, 120 + question.length);
      else if (question && q.length > 2 && (q.includes(question) || question.includes(q))) score = Math.max(score, 40 + Math.min(q.length, question.length));
      if (score > bestScore) { best = faq; bestScore = score; }
    }
    return best?.answer || text("fallback");
  };

  async function requestAiReply(question) {
    const faqs = (window.PortfolioStore?.getData()?.customFaqs || []).slice(0, 16).map((faq) => ({
      question: String(faq.question || "").slice(0, 180),
      keywords: String(faq.keywords || "").slice(0, 400),
      answer: String(faq.answer || "").slice(0, 1000),
      lang: String(faq.lang || "").slice(0, 12),
    }));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 40000);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, faqs, language: isUrdu() ? "ur" : "en" }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Chat API returned ${response.status}`);
      const data = await response.json();
      if (typeof data.answer !== "string" || !data.answer.trim()) throw new Error("Chat API returned no answer");
      return data.answer.trim();
    } finally {
      clearTimeout(timeout);
    }
  }

  const initChatWidget = () => {
    if (document.querySelector(".chat-widget")) return;
    const data = window.PortfolioStore?.getData() || {};
    const faqs = Array.isArray(data.customFaqs) ? data.customFaqs : [];
    const widget = document.createElement("div");
    widget.className = "chat-widget";
    widget.innerHTML = `
      <div class="chat-panel" id="chat-panel" role="dialog" aria-label="Portfolio Chat Assistant" hidden>
        <div class="chat-header"><div class="chat-header-info"><span class="chat-status-dot" aria-hidden="true"></span><div>
          <div class="chat-header-title" data-i18n="chat_title">Portfolio Assistant</div><div class="chat-header-sub" data-i18n="chat_sub">Ask about portfolio topics</div>
        </div></div><button type="button" class="chat-close-btn" id="chat-close-btn" aria-label="Close chat">&times;</button></div>
        <div class="chat-messages" id="chat-messages" aria-live="polite" aria-relevant="additions text"><div class="chat-msg chat-msg--bot" id="chat-greeting"></div></div>
        <div class="chat-chips" id="chat-chips"></div>
        <form class="chat-form" id="chat-form"><input type="text" class="chat-input" id="chat-input" placeholder="Ask a question..." data-i18n-placeholder="chat_placeholder" autocomplete="off" maxlength="700" /><button type="submit" class="chat-send-btn" data-i18n="chat_send">Send</button></form>
      </div>
      <button type="button" class="chat-toggle-btn" id="chat-toggle-btn" aria-expanded="false" aria-controls="chat-panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg><span data-i18n="chat_btn">Ask about Fida</span></button>`;
    document.body.appendChild(widget);
    const panel = document.getElementById("chat-panel");
    const toggle = document.getElementById("chat-toggle-btn");
    const input = document.getElementById("chat-input");
    const form = document.getElementById("chat-form");
    const sendButton = form.querySelector("button[type='submit']");
    const messagesEl = document.getElementById("chat-messages");
    const greeting = document.getElementById("chat-greeting");
    const chips = document.getElementById("chat-chips");
    greeting.textContent = text(faqs.length ? "greeting" : "empty");

    const appendMsg = (value, sender, extraClass = "") => {
      const bubble = document.createElement("div");
      bubble.className = `chat-msg chat-msg--${sender}${extraClass ? ` ${extraClass}` : ""}`;
      bubble.textContent = value;
      messagesEl.appendChild(bubble);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return bubble;
    };

    async function handleQuestion(value) {
      const question = String(value || "").trim().slice(0, 700);
      if (!question || sendButton.disabled) return;
      appendMsg(question, "user");
      input.value = "";
      sendButton.disabled = true;
      input.disabled = true;
      chips.querySelectorAll("button").forEach((chip) => { chip.disabled = true; });
      const pending = appendMsg(text("thinking"), "bot", "chat-msg--loading");
      try {
        pending.textContent = await requestAiReply(question);
        pending.classList.remove("chat-msg--loading");
      } catch (error) {
        console.warn("Portfolio AI chat unavailable; using saved FAQs.", error);
        pending.textContent = text("unavailable");
        pending.classList.remove("chat-msg--loading");
        pending.classList.add("chat-msg--error");
        appendMsg(buildFaqReply(question), "bot");
      } finally {
        sendButton.disabled = false;
        input.disabled = false;
        chips.querySelectorAll("button").forEach((chip) => { chip.disabled = false; });
        input.focus();
      }
    }

    let lastLang = "";
    const renderFaqChips = () => {
      const currentFaqs = window.PortfolioStore?.getData()?.customFaqs || [];
      const activeLang = String(window.PortfolioI18n?.getLanguage?.() || window.PortfolioStore?.getData()?.language || document.documentElement.lang || "en").toLowerCase().split("-")[0];
      const matchingFaqs = currentFaqs.filter((faq) => faq.question && (!faq.lang || String(faq.lang).toLowerCase().split("-")[0] === activeLang));
      const visibleChips = (matchingFaqs.length ? matchingFaqs : currentFaqs.filter((faq) => faq.question)).slice(0, 2);
      chips.replaceChildren();
      visibleChips.forEach((faq) => {
        const chip = document.createElement("button");
        chip.type = "button"; chip.className = "chat-chip"; chip.textContent = faq.question;
        chip.addEventListener("click", () => handleQuestion(faq.question));
        chips.appendChild(chip);
      });
      greeting.textContent = text(currentFaqs.length ? "greeting" : "empty");
      lastLang = activeLang;
    };
    renderFaqChips();
    window.addEventListener("portfolio:updated", renderFaqChips);
    const langObserver = new MutationObserver(() => {
      const activeLang = String(window.PortfolioI18n?.getLanguage?.() || window.PortfolioStore?.getData()?.language || document.documentElement.lang || "en").toLowerCase().split("-")[0];
      if (activeLang !== lastLang) renderFaqChips();
    });
    langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });

    toggle.addEventListener("click", () => {
      if (panel.hasAttribute("hidden")) { panel.removeAttribute("hidden"); toggle.setAttribute("aria-expanded", "true"); input.focus(); }
      else { panel.setAttribute("hidden", ""); toggle.setAttribute("aria-expanded", "false"); }
    });
    document.getElementById("chat-close-btn").addEventListener("click", () => {
      panel.setAttribute("hidden", ""); toggle.setAttribute("aria-expanded", "false"); toggle.focus();
    });
    form.addEventListener("submit", (event) => { event.preventDefault(); handleQuestion(input.value); });
    window.PortfolioI18n?.applyLanguage(language());
  };
  document.addEventListener("DOMContentLoaded", initChatWidget);
})();
