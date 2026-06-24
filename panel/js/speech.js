// speech.js — voice both directions, on-device, free.
//   Voice OUT: SpeechSynthesis  (the interviewer speaks)
//   Voice IN:  SpeechRecognition (the candidate answers)
// The API key only ever pays for the thinking, never for voice.

const Speech = {
  // ════════════════════ VOICE OUT (SpeechSynthesis) ════════════════════
  _voice: null,
  _voiceReady: false,

  synthSupported() { return typeof window !== "undefined" && "speechSynthesis" in window; },

  // Resolve a preferred English voice. Voices can load async on first run.
  initVoices(cb) {
    if (!this.synthSupported()) { if (cb) cb(); return; }
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return false;
      this._voice = this._chooseVoice(voices);
      this._voiceReady = true;
      if (cb) cb();
      return true;
    };
    if (!pick()) {
      window.speechSynthesis.onvoiceschanged = () => { pick(); };
    }
  },

  _chooseVoice(voices) {
    const en = voices.filter(v => v.lang && /^en/i.test(v.lang));
    for (const pref of CONFIG.VOICE_LANG_PREFS) {
      const m = en.find(v => v.lang.toLowerCase().startsWith(pref.toLowerCase()));
      if (m) return m;
    }
    return en[0] || voices[0] || null;
  },

  // Speak a line. Honors the mute setting (still no-op + onend when muted).
  speak(text, opts) {
    opts = opts || {};
    if (!this.synthSupported() || Storage.getSettings().muted) { if (opts.onend) opts.onend(); return; }
    try {
      window.speechSynthesis.cancel(); // stop anything mid-utterance
      const u = new SpeechSynthesisUtterance(text);
      if (this._voice) { u.voice = this._voice; u.lang = this._voice.lang; }
      else { u.lang = "en-US"; }
      u.rate = CONFIG.SPEECH_RATE;
      u.pitch = CONFIG.SPEECH_PITCH;
      if (opts.onend) u.onend = opts.onend;
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (opts.onend) opts.onend();
    }
  },

  stopSpeaking() {
    if (this.synthSupported()) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  },

  // ════════════════════ VOICE IN (SpeechRecognition) ════════════════════
  _rec: null,
  _listening: false,
  _finalText: "",
  _onFinal: null,

  recSupported() {
    return typeof window !== "undefined" &&
      !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  },

  // Begin listening. The candidate controls when the answer ends:
  //   onInterim(committedText, interimText) — fires as words come in
  //   onFinal(text)  — fires when stopListening() is called (the user taps Done)
  //   onError(err)   — only for unrecoverable errors (mic denied / unsupported)
  startListening(handlers) {
    handlers = handlers || {};
    if (!this.recSupported()) { if (handlers.onError) handlers.onError(new Error("UNSUPPORTED")); return false; }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    this._finalText = "";
    this._onFinal = handlers.onFinal || null;
    this._listening = true;

    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) this._finalText += r[0].transcript + " ";
        else interim += r[0].transcript;
      }
      if (handlers.onInterim) handlers.onInterim(this._finalText.trim(), interim.trim());
    };

    rec.onerror = (ev) => {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        this._listening = false;
        if (handlers.onError) handlers.onError(new Error("DENIED"));
      }
      // 'no-speech' / 'aborted' / 'network' are recoverable — onend restarts.
    };

    // Safari ends recognition after a short silence. As long as the user
    // hasn't tapped Done, restart so a mid-answer pause never ends the answer.
    rec.onend = () => {
      if (this._listening) {
        try { rec.start(); } catch (e) { /* transient: already starting */ }
      }
    };

    this._rec = rec;
    try { rec.start(); }
    catch (e) { /* start() can throw if called again too quickly; onend will recover */ }
    return true;
  },

  // The user tapped Done. Finalize and return the captured text.
  stopListening() {
    this._listening = false;
    if (this._rec) { try { this._rec.stop(); } catch (e) {} }
    const text = this._finalText.trim();
    if (this._onFinal) this._onFinal(text);
    return text;
  },

  // Abort without firing onFinal (e.g. leaving the screen).
  cancelListening() {
    this._listening = false;
    if (this._rec) { try { this._rec.abort(); } catch (e) {} }
  },

  isListening() { return this._listening; },
};
