// app.js — state machine, screen routing, the interview loop, scorecard,
// history. Plain DOM, no framework. Loaded last; everything above is ready.

const App = {
  els: {},
  mode: "realistic",
  inputMode: "voice", // "voice" | "typed"
  iv: null,           // the active interview run
  scRetryQuestion: null,
  micBase: "",        // textarea text captured when listening began

  // ════════════════════════ BOOT ════════════════════════
  boot() {
    this.cache();
    Speech.initVoices();

    const settings = Storage.getSettings();
    this.mode = settings.mode || "realistic";

    this.populateCompetencies();
    this.reflectMode();
    this.reflectMute();
    this.wire();

    // Voice availability
    if (!Speech.recSupported()) {
      this.inputMode = "typed";
      this.els.voicewrap.classList.add("hidden");
      this.els.toggleInput.classList.add("hidden");
    }

    this.route(Storage.hasKey() ? "home" : "setup");
  },

  cache() {
    this.els = {
      // screens
      screenSetup: gid("screen-setup"), screenHome: gid("screen-home"),
      screenInterview: gid("screen-interview"), screenScorecard: gid("screen-scorecard"),
      screenHistory: gid("screen-history"),
      // setup
      setupKey: gid("setup-key"), setupSave: gid("setup-save"), setupClear: gid("setup-clear"),
      setupStatus: gid("setup-status"), setupBack: gid("setup-back"),
      // home
      toHistory: gid("to-history"), toSetup: gid("to-setup"), modeGrid: gid("mode-grid"),
      startRandom: gid("start-random"), competencySelect: gid("competency-select"),
      startCompetency: gid("start-competency"), startPanel: gid("start-panel"),
      // interview
      ivProgress: gid("iv-progress"), ivCompetency: gid("iv-competency"), ivEnd: gid("iv-end"),
      ivLine: gid("iv-line"), ivReplay: gid("iv-replay"), ivMute: gid("iv-mute"),
      ivThinking: gid("iv-thinking"), ivTranscript: gid("iv-transcript"), ivError: gid("iv-error"),
      voicewrap: gid("iv-voicewrap"), ivMic: gid("iv-mic"), ivInterim: gid("iv-interim"),
      ivAnswer: gid("iv-answer"), toggleInput: gid("iv-toggle-input"), ivSend: gid("iv-send"),
      // scorecard
      scTitle: gid("sc-title"), scPanelSummary: gid("sc-panel-summary"), scOverall: gid("sc-overall"),
      scScores: gid("sc-scores"), scFlags: gid("sc-flags"), scStrengths: gid("sc-strengths"),
      scFixes: gid("sc-fixes"), scRetry: gid("sc-retry"), scNext: gid("sc-next"), scHome: gid("sc-home"),
      // history
      histBack: gid("hist-back"), histTracker: gid("hist-tracker"),
      histSessions: gid("hist-sessions"), histClear: gid("hist-clear"),
    };
  },

  wire() {
    const e = this.els;

    // Setup
    e.setupSave.addEventListener("click", () => this.saveKey());
    e.setupClear.addEventListener("click", () => this.clearKey());
    e.setupBack.addEventListener("click", () => this.route("home"));
    e.setupKey.addEventListener("keydown", (ev) => { if (ev.key === "Enter") this.saveKey(); });

    // Home nav
    e.toSetup.addEventListener("click", () => { e.setupBack.classList.toggle("hidden", !Storage.hasKey()); this.route("setup"); });
    e.toHistory.addEventListener("click", () => this.openHistory());

    // Mode
    e.modeGrid.querySelectorAll(".mode-btn").forEach(btn => {
      btn.addEventListener("click", () => this.setMode(btn.dataset.mode));
    });

    // Start
    e.startRandom.addEventListener("click", () => this.startRandom());
    e.startCompetency.addEventListener("click", () => this.startCompetency());
    e.startPanel.addEventListener("click", () => this.beginPanel());

    // Interview controls
    e.ivReplay.addEventListener("click", () => { if (this.iv) Speech.speak(this.iv.currentLine); });
    e.ivMute.addEventListener("click", () => this.toggleMute());
    e.ivMic.addEventListener("click", () => this.toggleMic());
    e.toggleInput.addEventListener("click", () => this.toggleInputMode());
    e.ivSend.addEventListener("click", () => this.onSend());
    e.ivEnd.addEventListener("click", () => this.endAndScore());

    // Scorecard
    e.scHome.addEventListener("click", () => this.route("home"));
    e.scRetry.addEventListener("click", () => { if (this.scRetryQuestion) this.beginDrill(this.scRetryQuestion); });
    // sc-next label/handler set per-context in render

    // History
    e.histBack.addEventListener("click", () => this.route("home"));
    e.histClear.addEventListener("click", () => {
      if (confirm("Clear all saved sessions? This cannot be undone.")) { Storage.clearSessions(); this.openHistory(); }
    });
  },

  // ════════════════════════ ROUTING ════════════════════════
  route(name) {
    // leaving the interview screen: stop voice
    if (name !== "interview") { Speech.cancelListening(); Speech.stopSpeaking(); }
    const map = {
      setup: this.els.screenSetup, home: this.els.screenHome, interview: this.els.screenInterview,
      scorecard: this.els.screenScorecard, history: this.els.screenHistory,
    };
    Object.values(map).forEach(s => s.classList.remove("active"));
    (map[name] || this.els.screenHome).classList.add("active");
    window.scrollTo(0, 0);
  },

  // ════════════════════════ SETUP ════════════════════════
  saveKey() {
    const k = this.els.setupKey.value.trim();
    if (!k) { this.setupMsg("Enter your API key first.", "warn"); return; }
    Storage.setKey(k);
    this.els.setupKey.value = "";
    this.setupMsg("Saved on this device.", "ok");
    setTimeout(() => this.route("home"), 500);
  },
  clearKey() {
    Storage.clearKey();
    this.els.setupKey.value = "";
    this.setupMsg("Key cleared from this device.", "ok");
  },
  setupMsg(text, kind) {
    const s = this.els.setupStatus;
    s.textContent = text;
    s.className = "status " + (kind || "");
  },

  // ════════════════════════ HOME ════════════════════════
  populateCompetencies() {
    const sel = this.els.competencySelect;
    sel.innerHTML = "";
    QUESTION_BANK.forEach(q => {
      const o = document.createElement("option");
      o.value = q.id;
      o.textContent = q.id + " · " + q.competency;
      sel.appendChild(o);
    });
  },
  setMode(mode) {
    this.mode = mode;
    Storage.setSettings({ mode });
    this.reflectMode();
  },
  reflectMode() {
    this.els.modeGrid.querySelectorAll(".mode-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mode === this.mode);
    });
  },

  // ════════════════════════ START RUNS ════════════════════════
  pickPhrasing(q) { return q.questions[Math.floor(Math.random() * q.questions.length)]; },

  startRandom() {
    const q = QUESTION_BANK[Math.floor(Math.random() * QUESTION_BANK.length)];
    this.beginDrill(q);
  },
  startCompetency() {
    const id = this.els.competencySelect.value;
    const q = QUESTION_BANK.find(x => x.id === id);
    if (q) this.beginDrill(q);
  },
  beginDrill(q) {
    this.iv = {
      type: "drill",
      queue: [{ q, phrasing: this.pickPhrasing(q) }],
      idx: 0, collected: [], results: [],
      busy: false, endedEarly: false, currentLine: "",
      transcriptLines: [], dialogue: [], followups: 0,
    };
    this.route("interview");
    this.askCurrentQuestion();
  },
  beginPanel() {
    const queue = this.buildPanelQueue(CONFIG.PANEL_QUESTION_COUNT).map(q => ({ q, phrasing: this.pickPhrasing(q) }));
    if (!queue.length) return;
    this.iv = {
      type: "panel", queue, idx: 0, collected: [], results: [],
      busy: false, endedEarly: false, currentLine: "",
      transcriptLines: [], dialogue: [], followups: 0,
    };
    this.route("interview");
    this.askCurrentQuestion();
  },

  // Distinct competencies, distinct stories, no repeated burn group (Section 11).
  buildPanelQueue(n) {
    const bank = shuffle(QUESTION_BANK.slice());
    const usedStories = new Set(), usedGroups = new Set(), usedComps = new Set();
    const out = [];
    for (const q of bank) {
      if (out.length >= n) break;
      if (usedStories.has(q.story)) continue;
      if (q.burnGroup && usedGroups.has(q.burnGroup)) continue;
      if (usedComps.has(q.competency)) continue;
      out.push(q);
      usedStories.add(q.story);
      if (q.burnGroup) usedGroups.add(q.burnGroup);
      usedComps.add(q.competency);
    }
    return out;
  },

  // ════════════════════════ INTERVIEW LOOP ════════════════════════
  askCurrentQuestion() {
    const iv = this.iv;
    const entry = iv.queue[iv.idx];
    iv.questionObj = entry.q;
    iv.phrasing = entry.phrasing;
    iv.transcriptLines = [];
    iv.dialogue = [];
    iv.followups = 0;
    iv.currentLine = entry.phrasing;

    // labels
    this.els.ivProgress.textContent = iv.type === "panel"
      ? "Question " + (iv.idx + 1) + " of " + iv.queue.length
      : "Drill";
    this.els.ivCompetency.textContent = entry.q.competency;

    // reset UI
    this.els.ivTranscript.innerHTML = "";
    this.els.ivAnswer.value = "";
    this.els.ivInterim.textContent = "";
    this.hideError();
    this.setBusy(false);

    this.addLine("interviewer", entry.phrasing);
    this.setLine(entry.phrasing);
    Speech.speak(entry.phrasing);
    this.focusAnswer();
  },

  onSend() {
    if (this.iv && this.iv.busy) return;
    // make sure any in-progress listening is committed
    if (Speech.isListening()) { Speech.stopListening(); this.setMicListening(false); }
    const text = this.els.ivAnswer.value.trim();
    if (!text) { this.flash("Say or type an answer first."); return; }
    this.submitAnswer(text);
  },

  submitAnswer(text) {
    const iv = this.iv;
    this.addLine("candidate", text);
    iv.dialogue.push({ role: "user", content: text });
    this.els.ivAnswer.value = "";
    this.els.ivInterim.textContent = "";
    this.hideError();

    if (iv.followups < (CONFIG.MODE_CAPS[this.mode] || 2)) this.requestFollowup();
    else this.endQuestion();
  },

  async requestFollowup() {
    const iv = this.iv;
    this.setBusy(true, "thinking…");
    try {
      const line = await API.interviewer({
        question: iv.phrasing,
        substrate: iv.questionObj.substrate,
        probes: iv.questionObj.probes,
        mode: this.mode,
        messages: iv.dialogue,
      });
      this.setBusy(false);
      const trimmed = (line || "").trim();
      if (!trimmed || trimmed.indexOf(CONFIG.MOVE_ON) !== -1) { this.endQuestion(); return; }

      iv.followups++;
      iv.dialogue.push({ role: "assistant", content: trimmed });
      iv.currentLine = trimmed;
      this.addLine("interviewer", trimmed);
      this.setLine(trimmed);
      Speech.speak(trimmed);
      this.focusAnswer();
    } catch (err) {
      this.setBusy(false);
      this.showError(err.message || "Something went wrong.", () => this.requestFollowup());
    }
  },

  // Finish the current question. Drill → score now. Panel → collect, advance.
  endQuestion() {
    const iv = this.iv;
    const transcript = formatTranscript(iv.transcriptLines);
    const base = {
      questionId: iv.questionObj.id,
      competency: iv.questionObj.competency,
      phrasing: iv.phrasing,
      transcript,
    };

    if (iv.type === "drill") {
      this.scoreDrill(base);
    } else {
      iv.collected.push(base);
      const more = !iv.endedEarly && iv.idx < iv.queue.length - 1;
      if (more) { iv.idx++; this.askCurrentQuestion(); }
      else { this.finishPanel(); }
    }
  },

  async scoreDrill(base) {
    const iv = this.iv;
    this.setBusy(true, "scoring…");
    try {
      const score = await API.score({ question: base.phrasing, substrate: iv.questionObj.substrate, transcript: base.transcript });
      const item = Object.assign({}, base, { score });
      const session = {
        id: uuid(), date: new Date().toISOString(), mode: this.mode, type: "drill",
        items: [item], summary: null,
      };
      Storage.addSession(session);
      this.scRetryQuestion = iv.questionObj;
      this.renderScorecard(item);
    } catch (err) {
      this.setBusy(false);
      this.showError("Couldn't score that — " + (err.message || "try again."), () => this.scoreDrill(base));
    }
  },

  async finishPanel() {
    const iv = this.iv;
    // Route to scorecard and show a scoring state while we score each question.
    this.route("scorecard");
    this.els.scTitle.textContent = "Scoring panel…";
    this.els.scPanelSummary.classList.add("hidden");
    this.els.scOverall.textContent = "";
    this.els.scScores.innerHTML = "";
    this.els.scFlags.innerHTML = "";
    this.els.scStrengths.innerHTML = "";
    this.els.scFixes.innerHTML = "";
    this.els.scRetry.classList.add("hidden");
    this.els.scNext.classList.add("hidden");

    const items = [];
    for (let i = 0; i < iv.collected.length; i++) {
      const base = iv.collected[i];
      this.els.scOverall.textContent = "Scoring question " + (i + 1) + " of " + iv.collected.length + "…";
      try {
        const score = await API.score({
          question: base.phrasing,
          substrate: (QUESTION_BANK.find(q => q.id === base.questionId) || {}).substrate || "",
          transcript: base.transcript,
        });
        items.push(Object.assign({}, base, { score }));
      } catch (err) {
        // keep going; mark this one unscored
        items.push(Object.assign({}, base, { score: null, scoreError: err.message }));
      }
    }

    // Optional narrative summary (Section 9.3); fall back to client-side.
    let summary = null;
    const scored = items.filter(it => it.score);
    if (scored.length) {
      try {
        summary = await API.summary(scored.map(it => ({ competency: it.competency, overall: it.score.overall, flags: it.score.flags || [] })));
      } catch (e) { summary = null; }
    }

    const session = {
      id: uuid(), date: new Date().toISOString(), mode: this.mode, type: "panel",
      items, summary,
    };
    Storage.addSession(session);
    this.renderPanelScorecard(session);
  },

  endAndScore() {
    const iv = this.iv;
    if (!iv || iv.busy) return;
    if (Speech.isListening()) { Speech.stopListening(); this.setMicListening(false); }
    Speech.stopSpeaking();
    iv.endedEarly = true;

    const hasAnswer = iv.transcriptLines.some(l => l.role === "candidate");
    if (iv.type === "drill") {
      if (!hasAnswer) { this.route("home"); return; }
      this.endQuestion();
    } else {
      if (hasAnswer) { this.endQuestion(); }       // pushes current, then finishPanel
      else if (iv.collected.length) { this.finishPanel(); }
      else { this.route("home"); }
    }
  },

  // ════════════════════════ INTERVIEW UI HELPERS ════════════════════════
  setLine(text) { this.els.ivLine.textContent = text; },

  addLine(role, text) {
    this.iv.transcriptLines.push({ role, text });
    const wrap = el("div", "tline tline-" + role);
    wrap.appendChild(el("span", "tline-who", role === "interviewer" ? "Panel" : "You"));
    wrap.appendChild(el("p", "tline-text", text));
    this.els.ivTranscript.appendChild(wrap);
    this.els.ivTranscript.scrollTop = this.els.ivTranscript.scrollHeight;
  },

  setBusy(busy, label) {
    if (this.iv) this.iv.busy = busy;
    this.els.ivThinking.classList.toggle("hidden", !busy);
    if (label) this.els.ivThinking.textContent = label;
    this.els.ivSend.disabled = busy;
    this.els.ivMic.disabled = busy;
    this.els.ivEnd.disabled = busy;
    this.els.ivSend.classList.toggle("is-disabled", busy);
  },

  focusAnswer() {
    if (this.inputMode === "typed") { try { this.els.ivAnswer.focus(); } catch (e) {} }
  },

  // ── mic ──
  toggleMic() {
    if (this.iv && this.iv.busy) return;
    if (Speech.isListening()) {
      Speech.stopListening();
      this.setMicListening(false);
    } else {
      Speech.stopSpeaking();
      this.micBase = this.els.ivAnswer.value.trim();
      const started = Speech.startListening({
        onInterim: (committed, interim) => {
          const base = this.micBase ? this.micBase + " " : "";
          this.els.ivAnswer.value = (base + committed).trim();
          this.els.ivInterim.textContent = interim;
        },
        onFinal: (text) => {
          const base = this.micBase ? this.micBase + " " : "";
          this.els.ivAnswer.value = (base + text).trim();
          this.els.ivInterim.textContent = "";
        },
        onError: (err) => {
          this.setMicListening(false);
          if (err.message === "DENIED") this.flash("Mic blocked — switching to typing. Allow mic in Safari settings to use voice.");
          else this.flash("Voice input unavailable — type your answer.");
          this.forceTyped();
        },
      });
      if (started) this.setMicListening(true);
    }
  },
  setMicListening(on) {
    this.els.ivMic.classList.toggle("listening", on);
    this.els.ivMic.textContent = on ? "● Listening… tap Done" : "Tap to answer";
    if (!on) this.els.ivInterim.textContent = "";
  },

  // ── input mode ──
  toggleInputMode() {
    if (this.inputMode === "voice") this.forceTyped();
    else {
      this.inputMode = "voice";
      this.els.voicewrap.classList.remove("hidden");
      this.els.toggleInput.textContent = "⌨ Type instead";
    }
  },
  forceTyped() {
    this.inputMode = "typed";
    if (Speech.isListening()) { Speech.cancelListening(); this.setMicListening(false); }
    this.els.voicewrap.classList.add("hidden");
    this.els.toggleInput.textContent = "🎤 Use voice";
    this.focusAnswer();
  },

  // ── mute ──
  toggleMute() {
    const muted = !Storage.getSettings().muted;
    Storage.setSettings({ muted });
    if (muted) Speech.stopSpeaking();
    this.reflectMute();
  },
  reflectMute() {
    const muted = Storage.getSettings().muted;
    if (this.els.ivMute) this.els.ivMute.textContent = muted ? "🔇 Muted" : "🔊 Voice on";
  },

  // ── inline error / flash ──
  showError(msg, retryFn) {
    const e = this.els.ivError;
    e.innerHTML = "";
    e.appendChild(document.createTextNode(msg + " "));
    if (retryFn) {
      const b = el("button", "link-btn", "Retry");
      b.addEventListener("click", () => { this.hideError(); retryFn(); });
      e.appendChild(b);
    }
    e.classList.remove("hidden");
  },
  hideError() { this.els.ivError.classList.add("hidden"); this.els.ivError.innerHTML = ""; },
  flash(msg) { this.showError(msg); setTimeout(() => this.hideError(), 3500); },

  // ════════════════════════ SCORECARD (single) ════════════════════════
  renderScorecard(item, opts) {
    opts = opts || {};
    this.route("scorecard");
    const sc = item.score || {};
    this.els.scTitle.textContent = item.competency || "Scorecard";
    this.els.scPanelSummary.classList.add("hidden");

    this.els.scOverall.textContent = sc.overall || "No summary returned.";
    renderRings(this.els.scScores, sc.scores || {});
    renderFlags(this.els.scFlags, sc.flags || []);
    renderBullets(this.els.scStrengths, sc.strengths || [], "Nothing flagged as a standout this time.");
    renderBullets(this.els.scFixes, sc.fixes || [], "No fixes listed.");

    // buttons: Retry this question · New question · Home
    this.els.scRetry.classList.remove("hidden");
    this.els.scRetry.textContent = "Retry this question";
    this.els.scNext.classList.remove("hidden");
    this.els.scNext.textContent = "New question";
    this.els.scNext.onclick = () => this.startRandom();
  },

  // ════════════════════════ SCORECARD (panel aggregate) ════════════════════════
  renderPanelScorecard(session) {
    this.route("scorecard");
    const items = (session.items || []).filter(it => it.score);
    this.els.scTitle.textContent = "Panel summary";

    // Panel summary card
    const card = this.els.scPanelSummary;
    card.innerHTML = "";
    card.classList.remove("hidden");
    card.appendChild(el("h2", "section-h flush", "Panel summary"));

    const flags = collectFlags(items);
    const priorities = (session.summary && Array.isArray(session.summary.top_priorities) && session.summary.top_priorities.length)
      ? session.summary.top_priorities
      : topPrioritiesFromFlags(flags);
    const narrative = (session.summary && session.summary.summary) || this.computedNarrative(items, flags);

    card.appendChild(el("p", "summary-text", narrative));
    card.appendChild(el("h3", "mini-h", "Top priorities"));
    card.appendChild(renderBulletsNode(priorities, "No priorities — clean panel."));

    // per-question overalls
    card.appendChild(el("h3", "mini-h", "By question"));
    const perq = el("div", "perq");
    session.items.forEach(it => {
      const row = el("div", "perq-row");
      row.appendChild(el("span", "perq-comp", (it.questionId || "") + " · " + (it.competency || "")));
      row.appendChild(el("span", "perq-read", it.score ? avgOf(it.score.scores).toFixed(1) : "—"));
      perq.appendChild(row);
    });
    card.appendChild(perq);

    // Averaged rings, all flags, aggregate strengths/fixes
    this.els.scOverall.textContent = items.length
      ? "Averaged across " + items.length + " question" + (items.length > 1 ? "s" : "") + "."
      : "No questions were scored.";
    renderRings(this.els.scScores, averageScores(items));
    renderFlags(this.els.scFlags, flags);
    renderBullets(this.els.scStrengths, dedupe(items.flatMap(it => (it.score.strengths || []))).slice(0, 8), "—");
    renderBullets(this.els.scFixes, dedupe(items.flatMap(it => (it.score.fixes || []))).slice(0, 8), "—");

    // buttons: New panel · Home
    this.els.scRetry.classList.add("hidden");
    this.els.scNext.classList.remove("hidden");
    this.els.scNext.textContent = "New panel";
    this.els.scNext.onclick = () => this.beginPanel();
  },

  computedNarrative(items, flags) {
    if (!items.length) return "No questions were scored in this panel.";
    const avg = avgOf(averageScores(items)).toFixed(1);
    const top = mostCommonFlagType(flags);
    let s = "Across the panel you averaged " + avg + " out of 5. ";
    if (top) s += "The pattern to watch is " + FLAG_LABEL[top].toLowerCase() + " — it came up most often. ";
    else s += "No single weakness dominated. ";
    s += "See the per-question reads and flags below.";
    return s;
  },

  // ════════════════════════ HISTORY ════════════════════════
  openHistory() {
    this.route("history");
    this.renderTracker();
    this.renderSessions();
  },

  renderTracker() {
    const stats = Storage.computeStats();
    const wrap = this.els.histTracker;
    wrap.innerHTML = "";
    QUESTION_BANK.forEach(q => {
      const st = stats[q.id] || { count: 0, voice: [], fit: [] };
      const row = el("div", "track-row");
      const head = el("div", "track-head");
      head.appendChild(el("span", "track-name", q.id + " · " + q.competency));
      head.appendChild(el("span", "track-count", st.count ? "×" + st.count : "—"));
      row.appendChild(head);

      const sparks = el("div", "track-sparks");
      sparks.appendChild(sparkBlock("Voice", st.voice));
      sparks.appendChild(sparkBlock("Fit", st.fit));
      row.appendChild(sparks);
      wrap.appendChild(row);
    });
  },

  renderSessions() {
    const sessions = Storage.getSessions();
    const wrap = this.els.histSessions;
    wrap.innerHTML = "";
    if (!sessions.length) { wrap.appendChild(el("p", "muted", "No sessions yet. Run a drill or a panel.")); return; }

    sessions.forEach(s => {
      const scored = (s.items || []).filter(it => it.score);
      const avg = scored.length ? avgOf(averageScores(scored)).toFixed(1) : "—";
      const card = el("button", "session-card");
      const top = el("div", "session-top");
      top.appendChild(el("span", "session-date", formatDate(s.date)));
      top.appendChild(el("span", "session-avg", avg));
      card.appendChild(top);
      const meta = (s.type === "panel" ? "Panel · " : "Drill · ") + cap(s.mode) + " · " +
        (s.items || []).length + " question" + ((s.items || []).length > 1 ? "s" : "");
      card.appendChild(el("div", "session-meta", meta));
      const comps = (s.items || []).map(it => it.competency).join("  ·  ");
      card.appendChild(el("div", "session-comps", comps));
      card.addEventListener("click", () => {
        if (s.type === "panel") this.renderPanelScorecard(s);
        else if (s.items && s.items[0]) { this.scRetryQuestion = QUESTION_BANK.find(q => q.id === s.items[0].questionId) || null; this.renderScorecard(s.items[0]); }
      });
      wrap.appendChild(card);
    });
  },
};

// ════════════════════════ pure helpers ════════════════════════
function gid(id) { return document.getElementById(id); }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function uuid() { return "s-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function dedupe(a) { return Array.from(new Set(a)); }
function formatTranscript(lines) {
  return lines.map(l => (l.role === "interviewer" ? "Interviewer: " : "Candidate: ") + l.text).join("\n");
}
function formatDate(iso) {
  try { const d = new Date(iso); return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) + " " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); }
  catch (e) { return iso; }
}

const SCORE_KEYS = ["situation", "action", "result", "competency_fit", "probe_resilience", "voice"];
const SCORE_LABELS = { situation: "Situation", action: "Action", result: "Result", competency_fit: "Competency fit", probe_resilience: "Probe resilience", voice: "Voice" };
const FLAG_LABEL = {
  "trait-claim": "Trait claim", "overclaim": "Overclaim", "criticism": "Criticism",
  "substrate": "Substrate", "vague": "Vague", "written-style": "Written-style",
};
const PRIORITY_TEXT = {
  "trait-claim": "Stop claiming traits — show them through the story, don't label yourself.",
  "overclaim": "Cut overclaiming — don't inflate studied-not-operated experience or call a project a 'system'.",
  "criticism": "Avoid any criticism of past employers, managers, or colleagues.",
  "substrate": "Keep answers true to what actually happened — no invented detail.",
  "vague": "Replace vague abstractions with concrete nouns, named tools, and real numbers.",
  "written-style": "Sound spoken, not recited — loosen the written-style delivery.",
};

function clampScore(v) { v = Number(v); if (!isFinite(v)) return 0; return Math.max(0, Math.min(5, v)); }
function avgOf(scores) {
  const vals = SCORE_KEYS.map(k => clampScore(scores && scores[k])).filter(v => v > 0);
  if (!vals.length) return 0;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}
function averageScores(items) {
  const out = {}; SCORE_KEYS.forEach(k => {
    const vals = items.map(it => clampScore(it.score && it.score.scores && it.score.scores[k])).filter(v => v > 0);
    out[k] = vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : 0;
  });
  return out;
}
function collectFlags(items) { return items.flatMap(it => (it.score && it.score.flags) || []); }
function mostCommonFlagType(flags) {
  const c = {}; flags.forEach(f => { if (f && f.type) c[f.type] = (c[f.type] || 0) + 1; });
  let best = null, n = 0; Object.keys(c).forEach(k => { if (c[k] > n) { n = c[k]; best = k; } });
  return best;
}
function topPrioritiesFromFlags(flags) {
  const c = {}; flags.forEach(f => { if (f && f.type) c[f.type] = (c[f.type] || 0) + 1; });
  return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 3).map(t => PRIORITY_TEXT[t] || t);
}

// ── DOM renderers ──
function renderRings(container, scores) {
  container.innerHTML = "";
  SCORE_KEYS.forEach(k => {
    const v = clampScore(scores && scores[k]);
    const pct = (v / 5) * 100;
    const ring = el("div", "ring");
    ring.style.setProperty("--pct", pct);
    const inner = el("div", "ring-inner");
    inner.appendChild(el("span", "ring-num", v ? String(Math.round(v * 10) / 10) : "–"));
    ring.appendChild(inner);
    const cell = el("div", "ring-cell");
    cell.appendChild(ring);
    cell.appendChild(el("div", "ring-label", SCORE_LABELS[k]));
    container.appendChild(cell);
  });
}
function renderFlags(container, flags) {
  container.innerHTML = "";
  if (!flags || !flags.length) { container.appendChild(el("p", "no-flags", "No flags — clean answer.")); return; }
  flags.forEach(f => {
    const card = el("div", "flag flag-" + (f.type || "other"));
    card.appendChild(el("span", "flag-type", FLAG_LABEL[f.type] || (f.type || "Flag")));
    if (f.quote) card.appendChild(el("blockquote", "flag-quote", "“" + f.quote + "”"));
    if (f.note) card.appendChild(el("p", "flag-note", f.note));
    container.appendChild(card);
  });
}
function renderBullets(ul, arr, emptyText) {
  ul.innerHTML = "";
  if (!arr || !arr.length) { ul.appendChild(el("li", "muted", emptyText || "—")); return; }
  arr.forEach(s => ul.appendChild(el("li", null, s)));
}
function renderBulletsNode(arr, emptyText) {
  const ul = el("ul", "bullets");
  renderBullets(ul, arr, emptyText);
  return ul;
}
function sparkBlock(label, vals) {
  const wrap = el("div", "spark");
  wrap.appendChild(el("span", "spark-label", label));
  const bars = el("div", "spark-bars");
  if (!vals || !vals.length) { bars.appendChild(el("span", "spark-empty", "no data")); }
  else {
    vals.slice(-8).forEach(v => {
      const b = el("span", "spark-bar");
      b.style.height = (clampScore(v) / 5 * 100) + "%";
      b.title = String(v);
      bars.appendChild(b);
    });
  }
  wrap.appendChild(bars);
  return wrap;
}

document.addEventListener("DOMContentLoaded", () => App.boot());
