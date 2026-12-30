[![Stand With Ukraine](https://raw.githubusercontent.com/vshymanskyy/StandWithUkraine/main/banner2-direct.svg)](https://stand-with-ukraine.pp.ua)

# Suuudokuuu

A source-available Sudoku game for iOS, Android and the web, built with [React Native](https://reactnative.dev/) and [Expo](https://expo.dev/). The app links to a donation page that supports Ukraine.

| [![Play in your browser](apps/game-app/assets/chrome.png)](https://www.suuudokuuu.com/) | [![Download on the App Store](apps/game-app/assets/appstore-badge.png)](https://apps.apple.com/app/suuudokuuu/id6449440933) | [![Get it on Google Play](apps/game-app/assets/google-play-badge.png)](https://play.google.com/store/apps/details?id=com.vitaliiyehorov.suuudokuuu) |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |

![Gameplay](apps/game-app/assets/gameplay.gif)

## Features

- **Seven difficulty tiers**: Newbie, Easy, Medium, Hard, Nightmare, Hell and Infinity. Each tier is defined by the solving techniques its puzzles need. Hell and Infinity come from bundled, verified puzzle collections.
- **A difficulty rating on every puzzle**, on the [Sudoku Explainer](https://www.suuudokuuu.com/guides/sudoku-difficulty-rating) scale.
- **Hints that teach**: a hint names the technique and walks through it step by step before it shows the answer.
- **Replay** of every finished game, move by move, with the techniques used.
- **Challenges**: share a puzzle and your recorded run as a link, and a friend plays the same grid against your time.
- **Daily puzzle** with a streak.
- **Import from a photo**: scan a printed puzzle with the camera, or pick a photo or screenshot. Recognition runs on the device and the image is not uploaded.
- **Themes**: built-in themes plus a theme editor, in light and dark.
- **13 languages**: Arabic, Bengali, Chinese, English, French, German, Hindi, Indonesian, Portuguese, Spanish, Swedish, Ukrainian and Urdu.
- **Offline play**: puzzles are generated on the device or taken from the bundled collections, and progress is stored locally.
- No ads and no account.
- **Play in a chat**: the Suuudokuuu plugin is [available in ChatGPT and in Claude](https://www.suuudokuuu.com/sudoku-in-chatgpt-and-claude).

The website at [www.suuudokuuu.com](https://www.suuudokuuu.com/) also hosts guides such as [how to play](https://www.suuudokuuu.com/how-to-play), [solving techniques](https://www.suuudokuuu.com/techniques), [clues versus difficulty](https://www.suuudokuuu.com/guides/sudoku-clues-vs-difficulty) and [technique frequency by difficulty](https://www.suuudokuuu.com/guides/technique-frequency-by-difficulty).

## Quick start

Requirements: Node 26 (see [`.nvmrc`](.nvmrc)) and Bun 1.5 (pinned in [`package.json`](package.json) `packageManager`).

```bash
bun install
bun run --cwd apps/game-app web          # the app in a browser
bun run --cwd apps/game-app ios          # or android; needs the native toolchain
bun run --cwd apps/landing-app start    # the website
```

Common root commands:

```bash
bun run build          # build the website and the MCP widget (Turborepo)
bun run test           # unit tests (bun test)
bun run format         # bun fmt
bun run typecheck      # type check
bun run lint           # type-aware bun lint + Effect rules
bun run deadcode       # Knip
bun run cpd            # copy-paste detection (jscpd)
bun run i18n:sync      # extract and compile Lingui catalogs
```

Before you open a pull request, run the validation sequence from the repo root:

```bash
bun run format && bun run typecheck && bun run lint
```

Also run the unit tests you added or changed, and `bun run i18n:check` when you change user-facing text. The pre-push hook runs Knip and jscpd, and CI runs every build and suite except the component catalogue (`bun run --cwd tests/web-tests test:catalogue`).

## Packages

| Path                                                       | Purpose                                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [`apps/game-app`](apps/game-app/AGENTS.md)                 | Expo game app: UI, routes, SQLite platform layers, app runtime                       |
| [`packages/ui`](packages/ui/AGENTS.md)                     | Shared React Native components and hooks                                             |
| [`packages/theme`](packages/theme/AGENTS.md)               | Theme contract, design tokens and colour helpers                                     |
| [`packages/progress`](packages/progress/AGENTS.md)         | Persisted SQL schema, migrations, repositories and player-progress services (Effect) |
| [`apps/landing-app`](apps/landing-app/AGENTS.md)           | Static Next.js content and SEO site for www.suuudokuuu.com                           |
| [`packages/generator`](packages/generator/AGENTS.md)       | Sudoku generation, gameplay state, navigation and scoring                            |
| [`packages/solver-core`](packages/solver-core)             | Shared solver contract, grid utilities and conformance helpers                       |
| [`packages/solver-dlx`](packages/solver-dlx)               | Dancing Links exact-cover solver                                                     |
| [`packages/solver-bitmask`](packages/solver-bitmask)       | Typed-array bitmask solver                                                           |
| [`packages/techniques`](packages/techniques/AGENTS.md)     | Solving-technique detection and the logical-solve driver                             |
| [`packages/rating`](packages/rating/AGENTS.md)             | Sudoku Explainer difficulty rating                                                   |
| [`packages/puzzle-forge`](packages/puzzle-forge/AGENTS.md) | Technique-aware puzzle sourcing per difficulty tier                                  |
| [`packages/field-core`](packages/field-core/AGENTS.md)     | Headless interactive field engine and technique step-script player                   |
| [`packages/field-dom`](packages/field-dom/AGENTS.md)       | React DOM board renderer                                                             |
| [`packages/encoder`](packages/encoder/AGENTS.md)           | Compact encoding of game state for share links and replays                           |
| [`packages/hell-corpus`](packages/hell-corpus)             | Bundled, verified Hell and Infinity puzzle corpora                                   |
| [`packages/grid-vision`](packages/grid-vision/AGENTS.md)   | On-device recognition of a Sudoku grid and its digits from an image                  |
| [`packages/test-kit`](packages/test-kit)                   | In-memory SQLite test harness and coverage threshold check                           |
| [`tests/app-tests`](tests/app-tests/AGENTS.md)             | Store screenshot and app preview capture, and the E2E database fixtures              |
| [`tests/web-tests`](tests/web-tests/AGENTS.md)             | Playwright E2E tests against the Expo web export                                     |
| [`e2e`](e2e/AGENTS.md)                                     | iOS and Android E2E suite (standalone npm project, not a Bun workspace)              |

Each linked `AGENTS.md` describes that package's rules and structure. The root [`AGENTS.md`](AGENTS.md) holds the engineering rules for the whole repo.

## Continuous integration and releases

- **Pull requests** ([`pr.yml`](.github/workflows/pr.yml)) run formatting, type checks, lint, dead-code and copy-paste detection, unit tests and a Lingui catalog check. When a change can affect the app, they also run mobile and web E2E and publish a Vercel web preview and an EAS Update preview. The PR title and every commit must follow [Conventional Commits](https://www.conventionalcommits.org/), and the description must fill in the [template](.github/pull_request_template.md) ([`pr-title.yml`](.github/workflows/pr-title.yml)).
- **Merges to `main`** ship nothing: no version, no GitHub release and no website deploy.
- **Releases** ([`release.yml`](.github/workflows/release.yml), manual) open a pull request with the next version and the changelog. Merging it tags the version, creates the GitHub release, runs the checks on that commit and, when they pass, deploys the web app and the website to Vercel ([`deploy-production.yml`](.github/workflows/deploy-production.yml)).
- **Every night** the website is rebuilt from the latest release for the new daily puzzle.
- **Store builds** ([`native-publish.yml`](.github/workflows/native-publish.yml), manual, started from the release tag) build the released version with EAS and upload it to App Store Connect and the Google Play internal track, together with the store metadata from [`apps/game-app/fastlane`](apps/game-app/fastlane).
- **Store release** ([`store-release.yml`](.github/workflows/store-release.yml), manual, dry run by default) submits the iOS build for App Review and promotes the Android build from internal to production.
- **Over-the-air updates** ([`ota-production.yml`](.github/workflows/ota-production.yml), manual, dry run by default, started from a release tag or a `hotfix/*` branch) publish an EAS Update to the production channel only when the last store build has the same runtime version.

## Contributing

Bug reports, ideas and pull requests are welcome in [GitHub issues](https://github.com/vitalyiegorov/suuudokuuu/issues). Read the root [`AGENTS.md`](AGENTS.md) and the `AGENTS.md` of every package you touch, use Conventional Commits for commit messages and PR titles, and run the validation sequence above before you push.

To report a security issue, follow [`SECURITY.md`](SECURITY.md).

## Acknowledgements

Our Hell and Infinity difficulty levels stand on data curated by the wider Sudoku community over many years. Huge thanks to:

- [t-dillon/tdoku](https://github.com/t-dillon/tdoku) for the `puzzles2_17_clue` dataset (BSD 2-Clause licensed) behind our Hell-difficulty corpus, and to **Gordon Royle** of the University of Western Australia, who originally compiled the 17-clue collection; it was later completed and proven exhaustive by `champagne`, `blue`, and other members of the [Enjoy Sudoku forum](http://forum.enjoysudoku.com/).
- The [Enjoy Sudoku forum](http://forum.enjoysudoku.com/) community and `champagne`, who compiled the "hardest sudokus" database behind most of our Infinity-difficulty corpus.
- **Arto Inkala**, creator of Everest and AI Escargot, and the Enjoy Sudoku forum authors behind Golden Nugget, Kolk, Patience, Discrepancy, Fata Morgana, Cigarette, Imam Bayildi, Red Dwarf, Second Flush, Silver Plate, First Peak, and Platinum Blonde, the named world-record puzzles that round out our Infinity level.
- **Nicolas Juillerat**, creator of Sudoku Explainer, and the Enjoy Sudoku forum's Patterns Game community, whose SE rating methodology our difficulty scale follows.

## License

Suuudokuuu is licensed under the [O'SAASY License](LICENSE): the MIT terms, including keeping the copyright and permission notice, plus one added condition: you may not offer the Software itself as a competing hosted or SaaS product. Learn more at [osaasy.dev](https://osaasy.dev).
