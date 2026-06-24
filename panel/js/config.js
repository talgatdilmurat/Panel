// config.js — model name, token limits, and constants.
// Everything tunable lives here. Swap MODEL on a single line.

const CONFIG = {
  // ── Model ──────────────────────────────────────────────────────────────
  // Change this ONE line to swap the model the whole app uses:
  //   "claude-sonnet-4-6"          → default. Sharp probing + fast for a live loop.
  //   "claude-haiku-4-5-20251001"  → cheaper / faster.
  //   "claude-opus-4-8"            → max quality.
  MODEL: "claude-sonnet-4-6",

  // ── Anthropic API ──────────────────────────────────────────────────────
  API_URL: "https://api.anthropic.com/v1/messages",
  ANTHROPIC_VERSION: "2023-06-01",

  MAX_TOKENS_INTERVIEWER: 350,
  MAX_TOKENS_SCORER: 1100,
  MAX_TOKENS_SUMMARY: 500,

  // ── Interview behaviour ────────────────────────────────────────────────
  // Full mock panel: number of questions in a sequence.
  PANEL_QUESTION_COUNT: 5,

  // App-side follow-up caps per mode (Section 6). The interviewer can also
  // stop earlier by emitting the MOVE_ON sentinel below.
  MODE_CAPS: { realistic: 2, brutal: 4, coaching: 2 },

  // The interviewer outputs this exact token (alone) when it has nothing
  // further worth probing and a real panel would move on. The app then scores.
  MOVE_ON: "[[MOVE_ON]]",

  // ── Voice out (SpeechSynthesis) ────────────────────────────────────────
  SPEECH_RATE: 0.95,
  SPEECH_PITCH: 1.0,
  // Preferred voice languages, in order.
  VOICE_LANG_PREFS: ["en-CA", "en-US", "en-GB", "en"],

  // ── localStorage keys ──────────────────────────────────────────────────
  KEYS: {
    apiKey: "panel_api_key",
    settings: "panel_settings",
    sessions: "panel_sessions",
    stats: "panel_stats",
  },
};
