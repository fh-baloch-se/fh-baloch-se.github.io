/* ==========================================================================
   Contact Page — Dynamic Links Rendering & Form Validation
   ========================================================================== */

(() => {
  "use strict";

  const ICONS = {
    email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    github: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="18" cy="6" r="1" fill="currentColor"/></svg>`,
    facebook: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.4 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.1H7.5V13h2.7v8z"/></svg>`,
    x: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.9 5.8 22H2.6l7.3-8.4L2.2 2h6.5l4.5 6.7L18.9 2zm-1.1 18h1.7L7.7 3.9H5.9L17.8 20z"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7s-.2-1.6-.9-2.3c-.9-.9-1.8-.9-2.2-1C16.8 3.5 12 3.5 12 3.5s-4.8 0-7.9.2c-.4.1-1.3.1-2.2 1C1.2 5.4 1 7 1 7s-.2 1.9-.2 3.8v1.8C.8 14.5 1 16.4 1 16.4s.2 1.6.9 2.3c.9.9 2 .9 2.5 1C6.2 19.9 12 20 12 20s4.8 0 7.9-.2c.4-.1 1.3-.1 2.2-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8v-1.8C23.2 8.9 23 7 23 7zM9.5 15.2V8.8l6.2 3.2-6.2 3.2z"/></svg>`,
    fiverr: `<svg viewBox="0 0 24 24" fill="currentColor"><text x="4" y="18" font-size="16" font-weight="700" font-family="Arial">fi</text><circle cx="19" cy="17" r="1.5"/></svg>`,
    upwork: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/><text x="7" y="21" font-size="7" fill="currentColor" stroke="none" font-family="Arial">up</text></svg>`,
    website: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  };
  window.PortfolioContactIcons = ICONS;

  const escapeHtml = (val) =>
    String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const renderContacts = () => {
    const container = document.getElementById("dynamic-contact-links");
    if (!container || !window.PortfolioStore) return;

    const contacts = window.PortfolioStore.getData().contacts || [];
    if (!contacts.length) {
      container.innerHTML = `<div class="card"><p style="color: var(--text-secondary);">No contact links configured yet. Add them in the Admin Panel.</p></div>`;
      return;
    }

    container.innerHTML = contacts
      .map((item, idx) => {
        const iconSvg = ICONS[item.icon] || ICONS.globe;
        const isExternal = /^https?:\/\//i.test(item.url);
        const iconClass = idx % 2 === 0 ? "contact-icon contact-icon--orange" : "contact-icon";
        return `
          <a
            href="${escapeHtml(item.url)}"
            ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""}
            class="card contact-link-card reveal is-visible"
          >
            <div class="${iconClass}" aria-hidden="true">${iconSvg}</div>
            <div class="contact-link-meta">
              <span class="contact-link-label">${escapeHtml(item.label)}</span>
              <span class="contact-link-value">${escapeHtml(item.value)}</span>
            </div>
          </a>
        `;
      })
      .join("");
  };

  const initContactForm = () => {
    const form = document.getElementById("contact-form");
    const statusBox = document.getElementById("contact-form-status");
    if (!form || !statusBox) return;

    const setFieldError = (fieldId, msg) => {
      const input = document.getElementById(fieldId);
      const err = document.getElementById(`${fieldId}-error`);
      if (input) input.classList.toggle("is-invalid", Boolean(msg));
      if (err) err.textContent = msg || "";
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = document.getElementById("contact-name").value.trim();
      const email = document.getElementById("contact-email").value.trim();
      const subject = document.getElementById("contact-subject").value.trim();
      const message = document.getElementById("contact-message").value.trim();

      let isValid = true;
      setFieldError("contact-name", "");
      setFieldError("contact-email", "");
      setFieldError("contact-subject", "");
      setFieldError("contact-message", "");

      if (name.length < 2) {
        setFieldError("contact-name", "Please enter your name (at least 2 characters).");
        isValid = false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError("contact-email", "Please enter a valid email address.");
        isValid = false;
      }

      if (subject.length < 3) {
        setFieldError("contact-subject", "Please add a short subject.");
        isValid = false;
      }

      if (message.length < 10) {
        setFieldError("contact-message", "Please write at least 10 characters in your message.");
        isValid = false;
      }

      if (!isValid) {
        statusBox.hidden = false;
        statusBox.className = "form-status form-status--error";
        statusBox.textContent = "Please fix the highlighted fields above before sending.";
        return;
      }

      try {
        if (!window.SupabasePortfolio) throw new Error("The message service is not ready. Please try again shortly.");
        await window.SupabasePortfolio.submitMessage({ name, email, subject, message });
      } catch (error) {
        statusBox.hidden = false;
        statusBox.className = "form-status form-status--error";
        statusBox.textContent = error.message || "Your message could not be sent. Please try again.";
        return;
      }

      statusBox.hidden = false;
      statusBox.className = "form-status form-status--success";
      statusBox.textContent = `Thanks, ${name}! Your message has been saved to the Admin Inbox. You can also reach me directly at itzberlin18@gmail.com.`;
      form.reset();
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderContacts();
    initContactForm();
  });

  window.addEventListener("portfolio:updated", renderContacts);
})();
