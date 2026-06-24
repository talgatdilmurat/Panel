// storage.js — all localStorage reads/writes live here.
// Nothing else in the app touches localStorage directly.

const Storage = {
  // ── API key ────────────────────────────────────────────────────────────
  getKey() { return localStorage.getItem(CONFIG.KEYS.apiKey) || ""; },
  setKey(k) { localStorage.setItem(CONFIG.KEYS.apiKey, (k || "").trim()); },
  clearKey() { localStorage.removeItem(CONFIG.KEYS.apiKey); },
  hasKey() { return !!this.getKey(); },

  // ── Settings: { mode, model, muted } ───────────────────────────────────
  getSettings() {
    const def = { mode: "realistic", model: CONFIG.MODEL, muted: false };
    try {
      return Object.assign(def, JSON.parse(localStorage.getItem(CONFIG.KEYS.settings) || "{}"));
    } catch (e) {
      return def;
    }
  },
  setSettings(patch) {
    const next = Object.assign(this.getSettings(), patch);
    localStorage.setItem(CONFIG.KEYS.settings, JSON.stringify(next));
    return next;
  },

  // ── Sessions ───────────────────────────────────────────────────────────
  // Each: { id, date, mode, type:"drill"|"panel", items:[{questionId,
  //         competency, phrasing, transcript, score}], summary }
  getSessions() {
    try { return JSON.parse(localStorage.getItem(CONFIG.KEYS.sessions) || "[]"); }
    catch (e) { return []; }
  },
  addSession(session) {
    const all = this.getSessions();
    all.unshift(session); // newest first
    localStorage.setItem(CONFIG.KEYS.sessions, JSON.stringify(all));
    return session;
  },
  getSession(id) { return this.getSessions().find(s => s.id === id) || null; },
  clearSessions() { localStorage.removeItem(CONFIG.KEYS.sessions); },

  // ── Per-story tracker, computed from sessions ──────────────────────────
  // Returns { [questionId]: { count, competency, voice:[...], fit:[...] } }
  // Trend arrays read oldest → newest.
  computeStats() {
    const stats = {};
    const sessions = this.getSessions().slice().reverse(); // oldest first
    for (const s of sessions) {
      for (const it of (s.items || [])) {
        if (!it || !it.questionId) continue;
        const id = it.questionId;
        if (!stats[id]) stats[id] = { count: 0, competency: it.competency || "", voice: [], fit: [] };
        stats[id].count++;
        const sc = it.score && it.score.scores;
        if (sc) {
          if (typeof sc.voice === "number") stats[id].voice.push(sc.voice);
          if (typeof sc.competency_fit === "number") stats[id].fit.push(sc.competency_fit);
        }
      }
    }
    return stats;
  },
};
