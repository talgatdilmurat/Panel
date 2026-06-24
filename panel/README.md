# Panel — AI Behavioral Interview Trainer (v1)

A mobile-first web app that runs a *real* behavioral interview for the City of London
Business Systems Analyst role (posting C1425). The phone speaks the question aloud, you
answer aloud, the answer is transcribed on-device, and Claude reads your actual answer,
probes it like a real panel, and scores it against a behavioral rubric **and** your
specific voice rules.

Single-user, fully client-side. No backend, no build step, no accounts. The only paid
piece is the Anthropic API call that does the *thinking* (probe + score) — voice is free
and runs on-device.

## What's here

```
index.html          # all five screens, scripts in dependency order
css/styles.css       # navy / cream / brass, mobile-first
js/config.js         # model name + constants (change MODEL on one line)
js/storage.js        # localStorage (key, settings, sessions, stats)
js/data.js           # the customized question + probe bank (12 stories)
js/prompts.js        # interviewer / scorer / summary system prompts
js/api.js            # Anthropic Messages API wrapper (browser header)
js/speech.js         # SpeechSynthesis (out) + SpeechRecognition (in)
js/app.js            # state machine, interview loop, scorecard, history
```

## Deploy to GitHub Pages

1. Put the contents of this `panel/` folder in a repo (private is fine and recommended —
   though your key is **never** committed; it lives only in your browser).
2. **Settings → Pages → Deploy from branch → `main` / root.**
   (Private repos need a paid plan for Pages. A free public repo is acceptable here
   because the key is never in the code — your call.)
3. Open the Pages URL on your iPhone in Safari and **Share → Add to Home Screen** so it
   launches like an app.

## First run

1. On the **Setup** screen, paste your Anthropic API key (get one at
   [console.anthropic.com](https://console.anthropic.com/settings/keys)). It's stored only
   on your device, in your browser, and sent only to Anthropic.
2. Grant microphone permission when prompted.
3. Pick a mode (Realistic / Brutal / Coaching) and start a drill or a full mock panel.

## Notes

- **Model:** change the single `MODEL` line in `js/config.js` to swap between
  `claude-sonnet-4-6` (default), `claude-haiku-4-5-20251001` (cheaper/faster), or
  `claude-opus-4-8` (max quality).
- **Voice input:** uses the browser's `SpeechRecognition`. On some iOS Safari versions
  this isn't available — the app detects that and automatically falls back to typing.
  Every feature works typed (keyboard toggle on the interview screen).
- **Voice output** (`SpeechSynthesis`) works on iOS. For a more natural interviewer voice,
  download a premium voice in iPhone **Settings → Accessibility → Spoken Content → Voices**
  and the app uses it automatically.
- **The candidate controls when an answer ends.** Tap the mic to start, tap **Done** when
  finished — a mid-answer pause never cuts you off (recognition auto-restarts on silence).
- **Transcription is rough on purpose.** Every prompt instructs Claude to read intent and
  never penalize mis-heard technical terms (Esri→"Azure", Can-BICS→"can bix", etc.). The
  on-screen transcript is editable if you want to fix a key term before sending.

*v1 is behavioral only. Values questions come in v2 — the bank + prompt architecture
extends to them directly.*
