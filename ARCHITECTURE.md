# Marketing Science Arcade

One static Vite application with relative asset paths. React owns the screen state and renders accessible native controls. A run is identified by its cabinet, case and integer seed. No session or server is required.

- `src/engine` contains pure TypeScript simulations, case data, scoring and progression. Only this layer generates synthetic evidence. The original starter cases live in `scenarios.json`.
- `src/games` holds one interactive workspace per game. Inputs stay local to that run. A committed decision returns a structured score, breakdown, lesson and evidence to review.
- The shared shell owns cabinet selection, difficulty, sound, guide, reset/export and the debrief. A keyed workspace makes replay and seed changes independent of earlier inputs.
- Versioned progress saves best scores and attempt counts per case, so replay never takes points away. Unlocks and badges are derived from that record. Every standard case is available for practice. The CEO encounter and extra challenges depend on completed runs.
- Vitest exercises the engine separately from Playwright journeys through the real UI. Production output in `dist` contains all fonts and images.
