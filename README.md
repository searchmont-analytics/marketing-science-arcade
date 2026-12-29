# Marketing Science Arcade

Created by **Travis McCormack / Searchmont Analytics**.

BrightSide Entertainment’s CEO thinks every upward sales chart is a victory for marketing. Work with Dr. Nova, keep an eye on Glitch and decide which claims would survive a board meeting.

The game runs entirely in a browser. It includes 12 standard levels, five unlockable bonus cases, eight achievements and a four-stage CEO battle. BrightSide Entertainment and all customers, journeys, sales and test outcomes are fictional. No sign-in, API key, backend, analytics service or remote assets are required.

## Play immediately

[Play Marketing Science Arcade](https://marketing-science-arcade.pages.dev/) on desktop or mobile. Progress is saved in the current browser.

For an offline copy, run `npm run portable` after installing dependencies. Open **Marketing Science Arcade.html** from the generated `release` folder in a modern browser. This version includes the code, fonts, illustrations and notices.

- Choose any cabinet and any standard level. Quick Play prefers games you have yet to clear.
- Score **70/100** to clear a standard level. Each cabinet’s first win opens its bonus cases, which require **90/100**.
- Clear one standard level in each of the four cabinets to face the CEO. Score **80/100** in the showdown for Chief Science Officer.
- XP is the sum of your best scores, including partial scores. Beating a previous score adds only the difference. Replaying never takes away XP or unlocks.
- Choose **Progress map** for level stars and **Achievements** for badges. The player avatar opens sound, tutorial preferences, JSON export and reset. Sound effects start off.
- Navigate with Tab and Shift+Tab. Use Enter or Space to activate controls, arrow keys to tune sliders and Escape to close a dialog. All connections and evidence moves work by tapping or selecting buttons. The game respects reduced motion.
- Open **Field Guide** or **Science notes & formulas** while you play. No time limit applies.

## Watch a walkthrough

Open **How to play** in the arcade to see the overview or choose any game, including the final boss. Follow the illustrated moves and read the explanation beside each one. **Play all** runs the selected tour. Pause, replay a step, swipe left or right, or use the numbered buttons to study a move. The left and right arrow keys also work while a slide control has focus.

Choose **Listen** to hear Dr. Nova or Glitch explain the current move. **Play all** starts a narrated tour from the first slide unless you previously muted the voices. **Mute** keeps the visuals going. Use **CC** for synchronized captions, or open **Written instructions → Voice transcript** to read the entire conversation. The player profile saves tutorial voices and captions separately from sound effects.

The 20 English voiceovers were generated with OpenAI Sound for this game, trimmed and level-matched for each slide. The site loads one recording at a time. The offline edition embeds them all. If playback is blocked, captions take over and **Retry** starts that step again.

Each game opens with its own walkthrough. **Skip tutorial** starts this round immediately. **Skip future tutorials** also saves that preference. You can always open **Tutorial** during a round and return to your choices with **Continue**. **Written instructions** are available on every tour. With reduced motion enabled, each diagram shows the completed move.

The examples are independent of your scores and current seed. To reproduce the Lift Lab example, choose *The Noisy Launch* with seed `41239`, a seven-day window and a randomized 50/50 split. Compare 10,000 participants with 2,000 and check whether each interval includes zero.

## Run from source

Use Node.js 24 with npm. The supported minimum versions are listed in [package.json](package.json). In the project root, run the following.

```sh
npm install
npm run dev
```

Open the local URL Vite prints. The unbuilt source index requires Vite. Stop the server with Ctrl+C.

| Command | Result |
| --- | --- |
| `npm ci` | Reinstall from the checked-in dependency lock |
| `npm test` | Run the deterministic engine and progression tests |
| `npm run build` | Type-check and build the static site in `dist/` |
| `npm run build:cloudflare` | Run the same tests, type checks and production build as Cloudflare Pages |
| `npm run check:cloudflare` | Run that build and check the optional Workers package locally with a Wrangler dry run |
| `npm run preview` | Preview the latest build locally |
| `npm run portable` | Build the static site and generate `release/Marketing Science Arcade.html` |
| `npm run test:browser` | Exercise desktop and 320px gameplay, visual tutorials, progression, replay and settings in Playwright |
| `npm run test:release` | Rebuild and test a touch-driven round under a subdirectory and in the offline HTML file |

The optional browser checks use Playwright. Run `npx playwright install chromium` once, or select an existing Chrome install by setting `ARCADE_BROWSER=chrome`. In PowerShell this is `$env:ARCADE_BROWSER = "chrome"`. Test profiles are temporary. The browser suite starts Vite at `127.0.0.1:5176` or uses an existing development server there.

## Publish

### Production on Cloudflare Pages

[Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/git-integration/) watches [the GitHub repository](https://github.com/searchmont-analytics/marketing-science-arcade). Push or merge a change to `main` to update [the live game](https://marketing-science-arcade.pages.dev/). Cloudflare installs the locked dependencies, runs the simulation tests, checks TypeScript and builds the site. If a step fails, the previous deployment stays live.

| Setting | Value |
| --- | --- |
| Pages project | `marketing-science-arcade` |
| Root | Repository root |
| Production branch | `main` |
| Automatic production deployments | Enabled |
| Framework preset | None |
| Build command | `npm run build:cloudflare` |
| Build output directory | `dist` |
| Node.js | 24, set by `.node-version` |

To check a release, open **Workers & Pages → marketing-science-arcade → Deployments** in Cloudflare and match the production commit to GitHub. Open **Details** for the build log. To roll back, choose a previous successful production deployment and then revert the faulty change on `main`. The Pages integration needs no manual upload or API token in GitHub.

### Other Cloudflare hosting options

For an independent [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) project, upload the built `dist` folder or **marketing-science-arcade-pages.zip** from the release package. The archive root contains `index.html`, `assets/`, artwork and notices.

The optional [Workers Static Assets configuration](wrangler.workers.jsonc) serves the same `dist` folder. Its separate filename keeps it out of the Pages build. Use `npm run check:cloudflare` to validate it without publishing.

### Optional GitHub Pages deployment

1. Push the source files, including `package-lock.json` and [the Pages workflow](.github/workflows/pages.yml), to the default branch of a GitHub repository. Include the hidden `.github` directory when copying the files.
2. In **Settings → Pages**, set the publishing source to **GitHub Actions**.
3. In **Actions**, choose **Publish arcade to GitHub Pages**, then **Run workflow** on the default branch. The workflow installs the locked dependencies, runs the math tests, builds and deploys `dist`.
4. Open the deployment URL. Run the workflow again for subsequent releases. Publication is deliberately manual.

Relative URLs in [vite.config.ts](vite.config.ts) support both the domain root and a repository subdirectory. No rewrite rule is required. See [GitHub’s Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) and [Vite’s static deployment guide](https://vite.dev/guide/static-deploy.html).

## Game mechanics and scoring

| Game | What to do | Points |
| --- | --- | --- |
| Budget Boss | Rebalance $1M, pin channels, watch diminishing returns and reconstruct expected sales without the new campaign. | 60 profit, 40 counterfactual |
| Attribution Detective | Audit one order’s event trail, remove ineligible events, divide the value and flag evidence of a blind spot. | 34 audit, 33 rule, 33 limitation |
| Lift Lab | Set allocation, assignment, duration and size. Repair spillover or tracking problems. Convert a rate difference to orders and decide whether to ship. | 35 integrity, 15 precision, 16 projection, 34 decision |
| Causality Court | Unseal exhibits, draw directional links, issue a verdict and order better evidence. | 45 evidence map, 35 verdict, 20 follow-up |
| The $10 Million Question | Match evidence to claims, design a holdout, allocate $10M, stress-test the plan and give a board recommendation. | 30 evidence, 25 identification, 20 economics, 25 board statement |

The six supplied starter cases live in [scenarios.json](src/engine/scenarios.json). The game adds new cases and layers new tasks onto the supplied ones. [Architecture](ARCHITECTURE.md) maps the source modules. [Artwork](ARTWORK.md) records the built-in generation prompts for the three original WebP image assets. Pixel lettering uses Jersey 10 alongside Outfit and Space Mono. [Third-party notices](public/THIRD-PARTY-NOTICES.txt) cover bundled fonts, icons and libraries.

## Reproducing a run

Enter an integer of up to nine digits in the level picker, then select a level. A blank field picks a new seed. One example is **41239** in Lift Lab’s *The Noisy Launch*. Try 10,000 participants, 50% treatment, random assignment and seven days. In version 1.0.0 the result is 612/5,000 treatment and 492/5,000 control, or +2.40 percentage points and +24.39% relative lift. Replaying the same seed and design returns the same values. Change one choice to compare results.

The deterministic generator updates an unsigned 32-bit state with `1664525 × state + 1013904223`, then divides by 2³². Shuffling uses Fisher–Yates. The game and level determine the data-generating process. A seed controls parameters, synthetic observations, case details or exhibit arrangements. Case-specific lessons and definitions stay consistent across seeds. Fresh seeds and Quick Play selections use browser randomness outside the simulation.

## Science notes

### Budget Boss

One slider block is $10,000. Pins protect allocations. Increasing a channel draws blocks from unlocked channels, so spend always sums to $1M. The meter shows projected incremental profit. The channel labels show contribution per dollar for the next spend block. A value of $1 means that block would cover its cost under the model.

On a phone, scroll the channel mixer into view. The profit meter stays above the sliders as you tune the budget. **This move** compares the whole mix with the moment you started dragging. Move the slider back before lifting your finger to restore the original allocation. **Next $1** describes one channel, so it can look promising even when the money you took from another channel costs you more.

The game uses a pre-specified aggregate response model with scenario-specific prior spend and one lag. Each case supplies last month’s spend so that replay is independent of play order. Let `c = decay × previous spend` and `f(x) = ceiling × (1 − exp(−x / scale))`. New modeled revenue is `f(c + spend) − f(c)`. Expected sales without new media include underlying demand, seasonality, any competitor shock and `f(c)`. Observed sales add simulated new-media revenue and noise. The hidden response to new spend differs slightly from the forecast. Incremental profit is `0.45 × incremental revenue − new spend`.

For these separable concave curves, assigning each of 100 blocks to the largest remaining marginal gain maximizes simulated profit. Scoring compares profit with that benchmark and separately grades the components of the player’s forecast. A windfall from holiday demand or noise earns no extra points. This is a planning simulation. A real MMM fit needs appropriate controls, model checks, calibration, defensible assumptions and uncertainty analysis. See [Meridian’s guide to assessing model results](https://developers.google.com/meridian/docs/post-modeling/model-fit) and [response and adstock visualizations](https://developers.google.com/meridian/docs/user-guide/plot-media-visualizations).

### Attribution Detective

First or last touch assigns 100% to one eligible event. Linear shares equally. Position-based assigns 40% to each end and divides the remaining 20% among interior events. For one event it gives 100% and for two it gives 50% each. Largest-remainder rounding conserves exactly 100 percentage points and the order value in cents. Rounding each unit independently may create small display differences. The client brief defines which events qualify. A missing match or a loyal customer can make the observed path misleading. Even a perfectly balanced ledger cannot show whether an individual would have purchased without a campaign. See [the attribution concept](https://support.google.com/analytics/answer/10596866).

### Lift Lab

A seeded shuffle creates fixed treatment and control counts. The alternative assignment gives preferential access to more engaged customers. Each person has a baseline probability varying with engagement, plus the case’s treatment effect when exposed. Independent Bernoulli draws generate conversions. The observation fraction is `(days / 7)^1.4`. The spillover case exposes about 35% of controls unless sharing is blocked. The tracking case can drop around half of control purchases. The code compares outcomes by original assignment.

For observed proportions `t` and `c` with counts `nt` and `nc`, the absolute lift is `100 × (t − c)` percentage points. Relative lift is `100 × (t − c) / c` percent, undefined for zero control conversions. The large-sample 95% interval is `(t − c) ± 1.96 × sqrt(t(1−t)/nt + c(1−c)/nc)`. The game warns if any arm has fewer than ten conversions or nonconversions. The planning approximation uses 11% as a working rate and `2.8 × sqrt(0.11 × 0.89 × (1/nt + 1/nc))` as the detectable difference for approximately 80% power at a two-sided 5% threshold. These are teaching approximations. See [Penn State’s two-sample inference guide](https://online.stat.psu.edu/stat200/Lesson09).

The release rule requires a clean design, reliable approximation and an interval entirely above zero for a monitored rollout. An interval entirely below zero supports stopping for harm. Other results call for a fresh test. Including zero leaves the result inconclusive. The interval does not give a 95% probability for the fixed effect or account for systematic bias.

### Causality Court and the CEO

The map represents relationships supported by the exhibits. A missing arrow is unresolved. The court distinguishes shared causes, selection, reverse causality and a difference-in-differences design. In the closure case the change in the comparison city is subtracted from the local change. The interpretation depends on parallel untreated trends, no spillover and no simultaneous differential shock. See the [World Bank discussion of parallel trends](https://blogs.worldbank.org/en/impactevaluations/when-your-difference-differences-has-too-many-differences).

The CEO battle separates last year’s observed growth from next year’s projections. Each new budget block is $100,000. The stress slider scales modeled incremental revenue while spend and margin stay fixed. The downside illustrates sensitivity to a weaker response. It carries no probability or confidence level. The boss accepts both customer and matched-region randomization under their respective assumptions. Planning a future experiment does not recover the past counterfactual.

## Save behavior and limitations

Progress is local to the browser and origin under `brightside-arcade-v1`. Only scores, attempt counts, last seeds and preferences persist. Active rounds restart after a page reload. Downloaded JSON is an export for inspection. It does not synchronize devices. Some browsers restrict storage for local HTML files or private sessions. Use the hosted version for consistent persistence. A blocked save displays a warning and the game remains playable.

Browser checks use Chromium, including phone-width and emulated touch layouts. Physical iOS and Android devices and screen-reader combinations should be checked for any broader rollout. This teaching game uses synthetic scenarios and simplified models. Its scores and budget targets apply only inside the arcade.
