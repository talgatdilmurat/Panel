// api.js — Anthropic Messages API wrapper. The browser header
// (anthropic-dangerous-direct-browser-access) is what allows the call
// directly from Safari. The key is read from Storage at call time and is
// never hard-coded.

const API = {
  // Low-level POST. Returns data.content[0].text or throws a friendly Error.
  async _call({ system, messages, maxTokens }) {
    const key = Storage.getKey();
    if (!key) { const e = new Error("No API key saved."); e.code = "NO_KEY"; throw e; }

    let res;
    try {
      res = await fetch(CONFIG.API_URL, {
        method: "POST",
        headers: {
          "x-api-key": key,
          "anthropic-version": CONFIG.ANTHROPIC_VERSION,
          "content-type": "application/json",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: Storage.getSettings().model || CONFIG.MODEL,
          max_tokens: maxTokens,
          system,
          messages,
        }),
      });
    } catch (netErr) {
      const e = new Error("Couldn't reach the interviewer — check your connection.");
      e.code = "NETWORK";
      throw e;
    }

    if (!res.ok) {
      let detail = "";
      try { const body = await res.json(); detail = (body && body.error && body.error.message) || ""; } catch (_) {}
      let friendly;
      if (res.status === 401) friendly = "Couldn't reach the interviewer — your API key looks invalid.";
      else if (res.status === 429) friendly = "Rate limited by Anthropic — wait a moment and retry.";
      else if (res.status >= 500) friendly = "Anthropic had a server error — retry in a moment.";
      else friendly = "Couldn't reach the interviewer — " + (detail || ("HTTP " + res.status));
      const e = new Error(friendly);
      e.code = "HTTP_" + res.status;
      e.detail = detail;
      throw e;
    }

    const data = await res.json();
    const text = data && data.content && data.content[0] && data.content[0].text;
    if (typeof text !== "string") { const e = new Error("Empty response from the interviewer."); e.code = "EMPTY"; throw e; }
    return text;
  },

  // Interviewer turn. `messages` is the running dialogue: prior interviewer
  // lines are role "assistant", the candidate's answers are role "user".
  // The first message is always the candidate's first answer (the question
  // itself lives in the system prompt).
  async interviewer({ question, substrate, probes, mode, messages }) {
    const system = Prompts.buildInterviewer({ question, substrate, probes, mode });
    return this._call({ system, messages, maxTokens: CONFIG.MAX_TOKENS_INTERVIEWER });
  },

  // Scorer. The full transcript is embedded in the system prompt (per the
  // template); the user turn just triggers scoring. Returns parsed JSON.
  async score({ question, substrate, transcript }) {
    const system = Prompts.buildScorer({ question, substrate, transcript });
    const text = await this._call({
      system,
      messages: [{ role: "user", content: "Score this now." }],
      maxTokens: CONFIG.MAX_TOKENS_SCORER,
    });
    return this.parseJSON(text);
  },

  // Optional panel summary. `items` = array of { overall, flags }.
  async summary(items) {
    const system = Prompts.buildSummary();
    const payload = JSON.stringify(items);
    const text = await this._call({
      system,
      messages: [{ role: "user", content: payload + "\n\nSummarize now." }],
      maxTokens: CONFIG.MAX_TOKENS_SUMMARY,
    });
    return this.parseJSON(text);
  },

  // Strip ``` fences / stray prose and JSON.parse. Throws on failure so the
  // caller can show a graceful fallback.
  parseJSON(text) {
    let t = (text || "").trim();
    t = t.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
    // If extra prose surrounds the object, grab the outermost {...}.
    const first = t.indexOf("{");
    const last = t.lastIndexOf("}");
    if (first !== -1 && last !== -1 && (first > 0 || last < t.length - 1)) {
      t = t.slice(first, last + 1);
    }
    return JSON.parse(t);
  },
};
