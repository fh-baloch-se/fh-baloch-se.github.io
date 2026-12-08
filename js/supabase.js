/* ========================================================================
   Supabase connection for the static portfolio
   The publishable key is intended for browser use. Access is controlled by
   Supabase Auth and the Row Level Security policies in 01_setup.sql.
   ======================================================================== */
(() => {
  "use strict";

  const URL = "https://ouxbdtggdxgjswslqndv.supabase.co";
  const PUBLISHABLE_KEY = "sb_publishable_1UxKog2Av1CXMcgcMsdlhQ_o5OjZEG4";
  const ADMIN_EMAIL = "itzberlin18@gmail.com";
  const SESSION_KEY = "portfolio_supabase_session_v1";
  const Store = window.PortfolioStore;
  let session = readSession();

  function readSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); }
    catch { return null; }
  }

  function saveSession(next) {
    session = next;
    if (next) sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    else sessionStorage.removeItem(SESSION_KEY);
  }

  async function refreshSession() {
    if (!session?.refresh_token) return null;
    const response = await fetch(`${URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: { apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    if (!response.ok) { saveSession(null); return null; }
    const data = await response.json();
    saveSession({ ...data, expires_at: Date.now() + (data.expires_in || 3600) * 1000 });
    return session;
  }

  async function accessToken() {
    if (!session?.access_token) return PUBLISHABLE_KEY;
    if (session.expires_at && Date.now() > session.expires_at - 60000) {
      const renewed = await refreshSession();
      if (!renewed) return PUBLISHABLE_KEY;
    }
    return session?.access_token || PUBLISHABLE_KEY;
  }

  async function request(path, options = {}, authenticated = false) {
    const token = authenticated ? await accessToken() : PUBLISHABLE_KEY;
    const response = await fetch(`${URL}${path}`, {
      ...options,
      headers: {
        apikey: PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
      },
    });
    if (!response.ok) {
      let detail = "";
      try {
        const body = await response.json();
        detail = body.message || body.error_description || body.details || "";
      }
      catch { /* response body is optional */ }
      throw new Error(detail || `Supabase request failed (${response.status})`);
    }
    if (response.status === 204) return null;
    const type = response.headers.get("content-type") || "";
    return type.includes("application/json") ? response.json() : response.text();
  }

  function contentPayload(data) {
    const { messages, auth, ...content } = data;
    return { id: 1, data: content, updated_at: new Date().toISOString() };
  }

  async function saveContent(data) {
    await request("/rest/v1/site_content?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(contentPayload(data)),
    }, true);
  }

  async function loadContent() {
    const rows = await request("/rest/v1/site_content?id=eq.1&select=data");
    if (Array.isArray(rows) && rows[0]?.data && Store) Store.saveData(rows[0].data);
  }

  async function signIn(email, password) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (normalizedEmail !== ADMIN_EMAIL) throw new Error("This email is not authorized for the portfolio admin account.");
    const response = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: normalizedEmail, password }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.msg || data.message || data.error_description || "Login failed.");
    if (String(data.user?.email || "").toLowerCase() !== ADMIN_EMAIL) {
      saveSession(null);
      throw new Error("This Supabase account is not the configured portfolio admin.");
    }
    saveSession({ ...data, expires_at: Date.now() + (data.expires_in || 3600) * 1000 });

    const rows = await request("/rest/v1/site_content?id=eq.1&select=data");
    if (!Array.isArray(rows) || !rows.length) {
      await saveContent(Store.getData());
    }
    await loadContent();
    await loadMessages();
  }

  async function signOut() {
    if (session?.access_token) {
      try { await request("/auth/v1/logout", { method: "POST" }, true); }
      catch (error) { console.warn("Supabase sign-out request failed:", error); }
      finally { saveSession(null); }
    } else saveSession(null);
  }

  function isAdminAuthenticated() {
    return Boolean(session?.access_token && String(session.user?.email || "").toLowerCase() === ADMIN_EMAIL);
  }

  async function updatePassword(password) {
    await request("/auth/v1/user", { method: "PUT", body: JSON.stringify({ password }) }, true);
  }

  async function loadMessages() {
    const rows = await request("/rest/v1/messages?select=id,name,email,subject,message,read,created_at&order=created_at.desc", {}, true);
    if (!Store) return;
    const data = Store.getData();
    data.messages = (rows || []).map((m) => ({ ...m, timestamp: m.created_at }));
    Store.saveData(data);
  }

  async function submitMessage(message) {
    await request("/rest/v1/messages", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ name: message.name, email: message.email, subject: message.subject, message: message.message }),
    });
  }

  async function updateMessage(id, read) {
    const rows = await request(`/rest/v1/messages?id=eq.${encodeURIComponent(id)}&select=id,read`, {
      method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ read }),
    }, true);
    if (!Array.isArray(rows) || !rows.length) throw new Error("Message was not updated. Check the Supabase messages table permissions and row policies.");
    return rows[0];
  }

  async function deleteMessage(id) {
    const rows = await request(`/rest/v1/messages?id=eq.${encodeURIComponent(id)}&select=id`, {
      method: "DELETE", headers: { Prefer: "return=representation" },
    }, true);
    if (!Array.isArray(rows) || !rows.length) throw new Error("Message was not deleted. Check the Supabase messages table permissions and row policies.");
    return rows[0];
  }

  async function uploadImage(file) {
    const safeName = String(file.name || "image").replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `uploads/${Date.now()}-${safeName}`;
    const token = await accessToken();
    const response = await fetch(`${URL}/storage/v1/object/portfolio/${path.split("/").map(encodeURIComponent).join("/")}`, {
      method: "POST",
      headers: { apikey: PUBLISHABLE_KEY, Authorization: `Bearer ${token}`, "Content-Type": file.type, "x-upsert": "false" },
      body: file,
    });
    if (!response.ok) throw new Error("Image upload failed. Check the Supabase admin login and portfolio storage bucket.");
    return `${URL}/storage/v1/object/public/portfolio/${path.split("/").map(encodeURIComponent).join("/")}`;
  }

  window.SupabasePortfolio = { signIn, signOut, isAdminAuthenticated, updatePassword, loadContent, loadMessages, submitMessage, updateMessage, deleteMessage, uploadImage };

  if (Store) {
    const localSave = Store.saveData;
    let syncQueue = Promise.resolve();
    Store.saveData = (nextData) => {
      const saved = localSave(nextData);
      if (isAdminAuthenticated()) {
        syncQueue = syncQueue.then(() => saveContent(saved)).catch((error) => {
          console.error("Supabase content save failed:", error);
          window.dispatchEvent(new CustomEvent("portfolio:sync-error", { detail: error.message }));
        });
      }
      return saved;
    };
    loadContent().catch((error) => console.error("Could not load Supabase portfolio content:", error));
  }
})();
