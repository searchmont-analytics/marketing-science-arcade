# Marketing Science Arcade

One static Vite application with relative asset paths. React owns the screen state and renders accessible native controls. A run is identified by its cabinet, case and integer seed. No session or server is required.

- `src/engine` contains pure TypeScript simulations, case data, scoring and progression. Only this layer generates synthetic evidence. The original starter cases live in `scenarios.json`.
- `src/games` holds one interactive workspace per game. Inputs stay local to that run. A committed decision returns a structured score, breakdown, lesson and evidence to review.
- The shared shell owns cabinet selection, difficulty, sound, guide, reset/export and the debrief. A keyed workspace makes replay and seed changes independent of earlier inputs.
- `src/tutorials` provides a shared slide player for the lobby, round introductions and in-game help. Each illustration renders a normalized point in time, with a complete still frame for reduced motion. The budget, credit, experiment and stress-test examples use the simulation functions. The player owns its playback state and has no access to the score or live round inputs.
- Each slide has a stable voice key. `src/tutorials/narration.ts` pairs it with a local MP3, speaker, motion window and timed captions. `Film.tsx` follows the audio clock, pauses in hidden tabs and behind dialogs, and falls back to a silent clock if playback fails. Keep the literal relative paths in the catalog so `scripts/standalone.mjs` can embed the recordings for offline use.
- Versioned progress saves best scores and attempt counts per case, so replay never takes points away. Unlocks and badges are derived from that record. Every standard case is available for practice. The CEO encounter and extra challenges depend on completed runs.
- Vitest exercises the engine separately from Playwright journeys through the real UI. Production output in `dist` contains all fonts and images.
