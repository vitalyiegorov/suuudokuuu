# App Package

Main Sudoku game application built with Expo 58, React Native 0.88, React 19.3, React Compiler, Expo Router, Effect v4 services over SQLite with `@effect/atom-react` atoms, Lingui 6, Reanimated 4, and React Native `StyleSheet` theme modules.

## Commands

```bash
bun run start
bun run ios
bun run ios:device
bun run android
bun run web
bun run prebuild

bunx --no-install turbo run export:web --filter=@suuudokuuu/game-app
bun run build:vercel

bun run i18n:sync
bun run ts
```

The app hosts no unit tests. Logic that needs tests lives in `@suuudokuuu/progress` or another domain package and is tested there with `bun test`.

After modifying user-facing text, run:

```bash
bun run i18n:sync
```

## Structure

The app follows the standard layout, `src/<module>/<kind>/<name>.<kind>.ts(x)` (root `## Layout`). A module imports only the modules above it in this table, and only routes and `index.ts` import `shell`. Lint checks that `@generic` imports no other module and that no module imports `shell`. Check the order of the other modules in review.

| Module       | Holds                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------- |
| `@generic`   | Helpers and constants that import no other module                                                                     |
| `puzzle`     | Puzzle generation service and its worker error                                                                        |
| `storage`    | App runtime, SQL layers, OPFS worker, atom registry, start-up atom, query atoms, default settings, catalog activation |
| `preference` | Settings query and update, reduced motion, vibration                                                                  |
| `theme`      | Theme context, provider and colours, custom themes                                                                    |
| `chrome`     | Page, header, sheet, buttons and other shared screen parts                                                            |
| `setting`    | Settings, option sheet, themes and theme editor screens                                                               |
| `game`       | Board, number pad, tips, hints, run hooks                                                                             |
| `import`     | Import screen                                                                                                         |
| `challenge`  | Race, record, results, won, lost and shared screens                                                                   |
| `history`    | Statistics, history lists, replay, rating explainer, scoring screen                                                   |
| `daily`      | Daily screen, week, streak                                                                                            |
| `play`       | Game screen, its settings, pause, winner and loser screens, confetti                                                  |
| `shell`      | Boot gate, providers, tab bars, home, privacy, beta and store intent screens                                          |

`shell` is the root module: it may import every other module, and none imports it. `src/app` holds the Expo Router routes, `src/i18n/locales` the Lingui catalogs, and `unistyles.config.ts` at the root is the first import of `index.ts`. `metro.config.js` picks a platform file (`.web.ts(x)`, `.ios.ts(x)`) before the shared one, also when only one of them is `.tsx`. It also keeps Metro's transform cache in this package's `node_modules/.cache/metro` unless `EXPO_METRO_CACHE_OUTPUT_DIR` is set, so exports running in two worktrees at once do not share it.

## React 19 Rules

1. Let React Compiler handle ordinary memoization. Do not add `React.memo`, `useMemo`, or `useCallback` by default.
2. Use manual memoization only for APIs that require stable callback identity, such as `useFocusEffect`.
3. Do not use `forwardRef` for new components. Accept `ref` as a regular prop when a component needs it.
4. Do not add `displayName`.
5. Keep derived render values as local constants instead of storing duplicate state.

## Component Patterns

1. Each file exports exactly one component, `<module>/component/<name>.component.tsx`, or one screen, `<module>/screen/<name>.screen.tsx`.
2. A context lives in `context/<name>.context.ts` and its provider in `component/<name>-provider.component.tsx`.
3. Keep route files thin. Routes should select and render screen components from the modules.
4. Extract repeated JSX rows/items into named components instead of render functions.
5. Extract complex JSX prop logic to named variables before the return.
6. Use named `handle*` functions for non-trivial handlers.
7. For many props, destructure inside the function body. For small components, destructuring in the signature is fine.
8. Keep component internals ordered as props, framework hooks, state/refs, external hooks, handlers, derived values, effects, return.
9. Use composition and explicit variant components instead of boolean-heavy mode props.
10. Prefer `children` for primary composed content instead of `render*` props or named content props.
11. A pure helper with several users is a `util` file of the owning module. A single-use helper and module-level data constants stay in the component file.
12. Component props are always declared inline as `interface Props`. Do not use `type Props`, `*PropsInterface`, or inline object parameter types for a single component. Promote a shared props interface only when the exact same shape is consumed by multiple components.

## Code Quality Rules (from PR reviews)

1. Context hooks check for a missing provider with `isDefined(context)`, never `context === null`.
2. Name state shapes. A `useState` whose value is an object type uses a named interface from the module's interface folder, not an inline `useState<{ ... }>`. Interfaces are `readonly` by default, one interface per file.
3. Derived state computed through if/else chains with mutable `let` variables is extracted to a pure function that returns the result; it is not built up in the component body.
4. A function returning `ReactNode` (such as a `getHeaderRight` helper) becomes a real component in its own file so it can use hooks.
5. Do not create named handler constants that only delegate to another call (`const handlePress = () => start()`). Inline the arrow at the call site. Non-trivial handlers stay named `handle*` functions.
6. Inline trivial constants and locals used once, including `t` strings and derived labels (`<Icon size={20} />`, ``entry.title ?? t`Unknown` ``). Keep a named value only for repeated use, narrowing, or genuinely clearer logic.
7. Do not inline a `reduce` or similar pattern when a shared util for it already exists in `@generic/util`; reuse it.
8. Hooks with similar return shapes share one generic interface instead of per-hook duplicates.
9. Return the effect directly from a method instead of binding it to an intermediate variable and returning that (`return yield* sql.withTransaction(...)`).
10. Run effects from `useEffect` at the edge with `appRuntime.runFork`, end them with `Effect.tapCause(Effect.logError)`, and interrupt the fiber in cleanup. Never an `async` function with `try`/`catch` inside an effect.
11. Fresh-object defaults: a function that returns an empty snapshot or default state returns a new object (`{ ...EMPTY_SNAPSHOT }`), never the shared module-level constant.
12. Long loops and bulk work yield to the UI between batches and commit each batch in its own short transaction; never hold a write transaction open across a yield.
13. Never change app behavior or add test-only product paths to make an E2E flow pass (see the root Engineering Rules).

## Styling And Themes

1. This app uses React Native `StyleSheet` modules, not NativeWind or CVA.
2. Keep a component's style objects in `style/<name>.style.ts` of its module.
3. Use theme tokens from `theme/` and shared generic styles instead of duplicating raw colors. Every card is filled with `surface.group`: use `AppSurfaceCard`, which keeps that translucent fill on an opaque base, so nothing behind the card shows through.
4. Preserve the existing theme contract in `ThemeInterface` from `@suuudokuuu/theme`.
5. Keep the test ids of a screen or component in `enum/<name>-selectors.enum.ts` of its module, as `<Name>SelectorsEnum`. `src/selectors.ts` exports the ones the web tests use, by name.
6. Never transform a theme color inside a unistyles `StyleSheet.create` (for example `applyColorAlpha(theme.colors.ink, 0.4)`). On web the theme values there are CSS variables, so the result is a malformed declaration that truncates every unistyles rule after it. Derive such colors in the component from `ThemeContext` instead.
7. Board colours form one brightness ladder: empty, filled, highlighted row/column/box, same digit, selected. Each step must stay visible on a dimmed phone in a dark room, so compare the composited colours at low brightness, not only at full. The lines inside a 3x3 box are a translucent `ink`, so they stay visible on every highlight, and the box frame is a mix of `background` and `ink`, softer in dark mode. The accessibility presets (`hasErrorOutline`) use `surface.border` and full `ink` instead.
8. A style that an element merges with another themed or `rt` style must not read `rt.screen` in `StyleSheet.create`. On web such an element stops following the window (jpudysz/react-native-unistyles#1430, seen in 3.8.1), so it can keep the size of the old layout after a rotation. Make the style a function and pass it the layout from `useAppLayout`. `30.late-window-resize.spec.ts` covers it.

### Tab screen insets

The native tabs run with `disableAutomaticContentInsets`, so UIKit never adds its own safe-area inset to a tab screen's scroll view. `ScreenChromeScrollView` already pads by the safe area on every platform, so a tab screen's `contentInsetTop` is only its own spacing, never a `Platform.OS === 'ios'` correction. Left on, `react-native-screens` switches the first scroll view to the automatic adjustment only if that scroll view is already mounted when the tab mounts its first child, so the system inset came and went with render timing.

### Tab headers

All four tab screens use `CollapsibleChromePage`, which also fades the content under the tab bar on every platform (on iOS the safe area already contains the tab bar, so its fade is shorter); a badge beside the title goes into its `trailing` prop. With a badge the header is the static `ScreenChromeHeader` and the title stays large, because a collapsed title has no free place beside it.

### Animated styles

Never set the same style property both statically and through an animated style on one node. Reanimated 4 renders an animated style into React as its first-render value and appends the last settled animated props after the component's own styles, so on native the settled animated value is what the commit carries and the statically computed value can never win. A node whose property is decided by React state must not have that property in a `useAnimatedStyle`, and a property that is genuinely animated must have the animated style as its only writer. When a state-driven color, opacity, or size needs emphasis, animate a property React never sets on that node, such as `transform` or a dedicated overlay.

## State And Persistence

Persisted state is SQLite owned by Effect v4 services in `@suuudokuuu/progress`. The root `## Effect` section is binding; load the `effect` skill before changing anything here.

1. `packages/progress` owns the persisted schemas, the SQL migration record, the repositories, the reactivity keys, and the services, which are all the app can reach: `CurrentRunService` (start, load, `enter`, which stores a run and removes it again when opening it fails, reset, pause, `returnFromAway`, resume, focus, the challenge clock, away/return and screenshot markers; save, classify, hint, undo, redo, mistake, and the candidates/input-mode mirror; finishing a run into difficulty stats, completed games, personal bests, played and daily days), `StoreReviewService`, `BackupService`, `SettingsService`, `CustomThemeService`, `CompletedGameService`, `DifficultyStatsService` and `PlayerStatsService`, all composed into the exported `ProgressLayer`. The app owns only the platform edge: the SQL platform layers, `src/storage/layer/app.layer.ts` (which provides `ProgressLayer` to both runtimes in `src/storage/runtime`), `databaseQueryAtom` (with the boot atom it waits on), and `BootGate`.
2. When persisted data changes shape, add a new SQL migration to the migration record in `packages/progress`, with a test in `packages/progress/test`. Never edit a shipped migration.
3. Platform layers: native uses `@effect/sql-sqlite-react-native` (op-sqlite), web uses `@effect/sql-sqlite-wasm` in an OPFS worker through a `.web.ts` sibling. Nothing above them may import a driver; services depend only on `SqlClient` and `Reactivity`.
4. Components read state through the query hooks (`useSettings`, `useCurrentRun`, `useElapsedTime`, `useCustomThemes`, `useDifficultyStats`, `useCompletedGames`, `usePlayerStats`), each reading a `databaseQueryAtom` keyed by a `ReactivityKeyEnum` from progress. The atom is declared in the hook's file, or in a `store` file when another file reads it too. A refresh keeps the previous value while waiting, so plain `useAtomValue` never flashes empty state. A screen that would show an empty message before its data has loaded waits for all of it, as `useHistoryOverview` does. Never read state through `useEffect` plus async state. Home and Daily wrap run values in `useShownRunValue`, which keeps what they showed at the tap until the board covers them. `CurrentRunService` commands go through `runCurrentRunCommand(currentRunService => currentRunService.method(...))`, which resolves after the write and the refreshed `currentRunAtom`, so a caller that navigates afterwards never renders the previous run. Settings writes from a control go through the save function of `useSaveSettings` (`preference/hook`), which also shows the one message for a save that failed, so a control shows the stored row and keeps no optimistic copy of its own; and Home's Start goes through `GameContext.createFromSettings`, which reads the settings row inside the creation fiber: the single connection queues that read behind a pending write, so a difficulty tapped just before Start is never lost; other services are called with `appRuntime.runPromise(Effect.flatMap(Service, service => service.method(...)))`. An effect started from `useEffect` uses `appRuntime.runFork` and interrupts the fiber in cleanup; `GameTimerController` runs the one-second tick and the `AppState` listener that way. `finishGameOnce` runs the end of a game once per engine: `currentRunService.finish` persists in the service's own fiber set after the pending move classifications, and `reset` on the result screen waits for it, so persistence survives the game screen unmounting. A win opens its result when that save is done, so the solved board stays visible instead of a black screen, and `GameSolvedShield` swallows taps until then. When the save fails, the run is kept and Home opens with a message; a game screen that opens on a solved board, after that or after a crash, finishes it again, or opens the stored board when the last move itself was not saved. A loss opens its result at once, because its board could still be played.
5. Every write goes through a repository that ends it with `sql.afterCommit(reactivity.invalidate([keys]))` (exceptions: `packages/progress/AGENTS.md`), and every read-modify-write of `current_run` runs in one `sql.withTransaction`, which the single SQLite connection serializes in call order. The clock is wall-clock based: the tick folds the time since `clock_checkpoint_ms` into `elapsed_time` (`elapsed_remainder_ms` carries the sub-second part) under `ReactivityKeyEnum.RunClock` only, so it re-renders only `useElapsedTime` readers and a delayed tick never loses time. Every `CurrentRunService` command ticks inside its transaction first, so scores and timeline deltas use the current time. On Android a link pauses and resumes the activity within milliseconds and React Native timers stop meanwhile, so leaving saves the run as `AWAY` at once and `returnFromAway` decides on return whether the player was really away. Only then does it save `PAUSED`, which makes `/game` show Pause in place: navigating there could replace the screen a link has just opened. Pausing and leaving the game screen stop an ordinary run's clock and focusing it restarts the checkpoint once the app is active (Android delivers a link while the app is paused), so time away (or a crash) is not counted; a challenge run's clock runs on, so its time away counts, and every clock stops when the board is solved, so a win that is saved later keeps its time. `useCurrentRun().elapsedTime` is stale between moves and must not be displayed, except on Pause, which opens after the paused run is saved and re-read. Do not write SQL from components, hooks, or atoms.
6. `RootProviders` mounts `RegistryContext.Provider` and `BootGate`, which renders nothing (the splash stays) until the settings and current-run atoms resolve. Both wait on the keep-alive `databaseBootAtom`, which runs the migrations, seeds the default settings row and activates the stored language. `BootGate` hides the splash once both atoms have loaded or one has failed. Progress saved before the SQLite release (the redux-persist `persist:root` payload in the old `ExpoSQLiteStorage` kv-store) is not imported.
7. The winner, loser and challenge result screens take the finished run from `CurrentRunService.reset`, which reads and deletes the row in one transaction after every pending write, so they never show a stale score or mistake count.
8. Persisted JSON columns and share or deep-link payloads are decoded with Effect `Schema` at the boundary. Keep puzzle invariants in `@suuudokuuu/generator`.
9. The Settings Backup section is the only file edge for progress: `BackupService` in progress owns the document and the merge rules, and the app only moves the JSON through the `settings-share-backup-file` and `settings-pick-backup-file` platform pairs (`expo-file-system` and `expo-sharing` on native, a data-URL download and a file input on web). OS backups need no app code: op-sqlite keeps the database in the iOS `Library` directory, which device and iCloud backups include, and `android.allowBackup` is pinned on so Android Auto Backup keeps the `databases` directory.

### Field state ownership

1. `@suuudokuuu/field-core` owns interactive field state: the `Sudoku` grid of record, the selected cell, notes/candidates, input mode, the auto-candidates flag, mistake counting, and completion detection. `GameProvider` creates the `FieldEngine` and `GameContext` exposes the creation commands, `engine` and `isCreatingGame`, never the snapshot, so a tap does not re-render every context reader.
2. A component that draws engine state reads it with `useGameSnapshot()` (`field`, `selectedCell`, `inputMode`, `candidates`); an event handler reads `engine.getSnapshot()` when it runs, never a value from the last render: after a busy moment React Native delivers several taps in one task, before React draws the first one. So a digit button always passes its tap on and `useGameInput` decides whether it counts; a button that drops its `onPress` while the selected cell is filled loses the digit of a fast player. Predicates come from `engine.Sudoku`. A board cell reads only its own entry of `snapshot.cellStates`: `FieldCell` (press target, label, success animation) subscribes to `cellStates[y][x].content` and `FieldCellSurface` (background, digits, notes) to the whole state. `FieldCell` is wrapped in `memo` because `Field` re-renders for its animation generations and 81 cells would follow. Keep `GameScreen` free of snapshot, clock and run subscriptions: the parts that show them (`GameStatusBlock`, `GameNumpad`, `GameInputTools`, `GameEngineEvents`) read them, `current_run` fields through `useCurrentRunValue(select)`. `engine.Sudoku` is not reference-stable across undo, so never store it in state or a ref.
3. Board input goes through `engine.selectCell`, `engine.inputValue` and `engine.toggleCandidate`. Scoring, the timeline log, haptics, confetti and routing stay app-side and are driven by the `moveApplied`, `mistake` and `completed` engine events subscribed in `play/hook/use-game-engine-events.hook.ts`.
4. The `current_run` row keeps `candidates`, `eliminatedCandidates`, `inputMode` and `showAutoCandidates` as a persistence mirror written by the same `CurrentRunService` calls that already carry timeline and scoring data. Every engine mutation that changes one of them calls its matching method in the same handler (`gameToggleInputMode`, `gameToggleAutoCandidates`, `gameToggleCellCandidate` pair the engine call with the write), and the call carries the engine-derived values read off `engine.serialize()`. The service copies that payload instead of recomputing candidate pruning or mode flipping, so there is only one implementation of each rule. `hint` is the exception: it must be called before `engine.applyStepScript()` so the `Hint` timeline event precedes the placement's `Cell` event, so it still applies its own eliminations to the mirror.
5. `GameProvider` enters a new run with `router.dismissTo('/game')`, never `router.replace('/game')`. A deep link can land on top of a live game screen, and a second mounted game screen would handle every engine event twice: each move saved twice, the run recorded twice, and an unencodable timeline that loses the replay and techniques. `e2e/tests/22.challenge-over-live-game.e2e.ts` covers it. `/game` and `/pause` leave the same way: with no run they render `DismissToHome`, never `<Redirect>`, which would mount a second Home over the one below the board. The Home buttons of the board and of Pause (`useGameExit`, also Escape on web) pause an ordinary run and keep it, without a question; Home then offers Continue, and starting another puzzle there asks before it replaces the run. Only a challenge run is ended by leaving it: its button asks first, then resets the run and lets that guard navigate.
6. The persisted `sudokuString` format is the unchanged `Sudoku.toString()` grid. Saved games, share links and replays depend on it, so it must never change shape.

### Undo and redo

1. `@suuudokuuu/field-core` owns the history itself. `UndoButton`, `RedoButton` and the web `Cmd/Ctrl+Z` shortcut all go through `gameGetHistoryControls` in `game/util/game-get-history-controls.util.ts`, which calls `engine.undo()` / `engine.redo()` and, only when the engine reports a step was taken, calls `CurrentRunService.undo` / `redo` with `gameGetFieldStatePayload(engine)`. That payload is the mirror update, so the persisted `sudokuString`, `candidates` and `eliminatedCandidates` are written by the same handler that moved the engine.
2. The service derives what happened by comparing the payload grid to the persisted one. A different grid means a placement was taken back or replayed; an identical grid means it was a note edit, which is free and touches nothing but the mirror.
3. A wrong value never reaches the board — it is counted as a mistake and discarded — so the engine never records it in history and undo can never erase a mistake. `mistakes` is what happened, not what is on the board, and undo leaves it alone.
4. Every `save` writes the awarded points onto its `TimelineEventKindEnum.Cell` event as `score`, next to `technique`. Undoing a placement removes that event from the timeline, returns its `score`, and charges `SudokuScoring.calculateUndoPenalty`. Returning the award is what stops a place/undo/place loop from farming points; redo pops the event back with a fresh think-time delta and re-awards it. `techniqueUsageCounts` in `player_stats` follows the same event in the same transaction.
5. Removing a Cell event carries its `ts` into the following event, so the accumulated deltas and every later absolute timestamp stay exact. This keeps the encoder invariant that the timeline replays into the persisted grid, which `applyCellEventsToField` relies on for handoff payloads. Nothing was added to `TimelineEventKindEnum`: undo is not a recorded event, it unrecords one.
6. `undoneMoves` is the redo stack. `save`, `hint` and `toggleCellCandidate` clear it because each of them pushes engine history, which truncates the engine's own future.
7. Undo and redo are hidden during a challenge run, and the shortcut is inert there. A challenge payload is a faithful record of the run, and neither an un-recorded note edit nor a re-recorded placement can be represented in it without extending the append-only encoder enum.
8. History is never serialized, so it does not survive a restart or a handoff. `createFromState` rebuilds the engine without it and `canUndo` is false again.

### Daily challenge

1. A daily run is an ordinary run. It goes through the same `FieldEngine`, scoring, timeline, hints and undo policy as any other game — the only difference is where the board came from and that the run remembers which day it belongs to. It is never a challenge run: `createDaily` always starts it with `isChallengeRun: false`, so ghost-challenge recording, its wall clock, and its undo/hint exclusions stay entirely separate flows.
2. The board is offline and deterministic. `GameContext.createDaily(maxMistakes)` resolves today's UTC date from the Effect clock with `getDailyDateString`, then passes `getDailyDifficulty(dateString)` and `getDailyPuzzleSeed(dateString)` through the shared generation service. This preserves the `forgeDailyPuzzle(dateString)` contract while allowing native generation on the worker runtime. Every device asking on the same UTC date forges the identical board with the identical rating, with no network call and no stored table. The seed derivation itself is specified in `packages/puzzle-forge/AGENTS.md`; do not re-derive a date key in the app.
3. `dailyDayNumber` on the `current_run` row is the whole run-scoped state, and `0` means "this run is not a daily". It is written once by `CurrentRunService.start` and never recomputed, so a run started at 23:50 UTC still records against the day it started when it is finished after midnight. `create` passes `0`; only `createDaily` passes today.
4. The persisted record is two additive fields: `dailyCompletedDayNumbers` (unique, ascending UTC day numbers of solved dailies) and `dailyBestStreak`. Both live in `player_stats`, so starting the next game keeps them. Only a **won** daily is recorded — `CurrentRunService.finish` ignores a lost or abandoned one — so there is no backfill and no catch-up.
5. Two different streaks exist on purpose and must not be merged. `playedDayNumbers` counts any game played on a **local** calendar day and feeds the history totals; `dailyCompletedDayNumbers` counts solved dailies on a **UTC** day and feeds the daily screen. `getDayStreak(dayNumbers, todayDayNumber)` of `@suuudokuuu/progress` is the one streak implementation both use, and it takes today's day number rather than a timestamp precisely so each caller supplies its own calendar.
6. `dailyGetStatus` is the only place the daily screen's three states are decided, and `completed` outranks `inProgress`. That ordering is what stops a finished daily from offering Continue into a run that is already over, and what makes the screen offer a fresh puzzle the moment UTC midnight moves past the day the current run belongs to.
7. `useDailyChallenge` reads "now" through a lazy `useState` initializer and, while the tab is focused, re-reads it from a `useFocusEffect` fiber (`appRuntime.runFork` of `Clock.currentTimeMillis` repeated on `Schedule.spaced` one minute, interrupted on blur), never during render. The daily screen is a tab, so it can stay mounted across midnight; the focused tick keeps the next-puzzle countdown current and rolls the screen over at UTC midnight.
8. The daily challenge lives on its own Daily tab (`app/(tabs)/daily.ts` → `DailyScreen`), not as a card on Home. The winner screen's `DailyStreakSummary` is unchanged.
9. A won daily writes its day number into `completed_games.daily_day_number` (migration `0002`, nullable, `NULL` for every other game). `CompletedGameService.findDailyResults` returns the first result per day, read through `useDailyResults` under `ReactivityKeyEnum.CompletedGames`. Dailies solved before that migration have no row to backfill, so the screen shows their date and difficulty without time or score. The limit of 20 stored games per difficulty counts ordinary games only, so daily results stay.
10. The screen leads with the title and `DailyStreakPill` (the current streak; the title is one short line), then `DailyCard`: today's summary or result, with the Play button in its bottom row. A solved day puts `DailyNextPuzzleBar` in that same row: the countdown to the next UTC midnight, tomorrow's difficulty, and `DailyShareButton`, which shares the solved board as a `Puzzle` link through `useShareGameState`, the same path the replay share uses. The card and the week strip are `AppSurfaceCard`s. Below it is the week strip (the last five days, today and tomorrow, with a band joining consecutive solves and a short dash under a missed day; days before the first finished game carry no dash). Its last line is the best streak, or what builds one while there is none. Then comes the recent solves list, which is left out until there is one. Difficulty is drawn with `HistoryDifficultyMeter` everywhere, so one tier has the same bars on Daily and in Statistics. The title and the streak stay in the fixed header; everything below them scrolls.

### Comfort primitives

1. `gameGetBoardGeometry` fits the board into the measured square and never scrolls or overflows it, because full-board scanning is the mechanic. The spacing setting (0, 2 or 5) is the gap on a 400pt board and scales with the board, so the three settings stay different on every screen. The cells take the rest, rounded down to a whole device pixel (a whole point on web), so on a phone they can be slightly under 44pt; each gap belongs to the touch area of the cells beside it.
2. The effective `cellMargin` flows from `useBoardGeometry` through `Field`/`ReplayField` into `gameGetCellGap`. Never read the `cellMargin` setting inside a cell again — the rendered margins must match the margins the geometry budgeted, or the board overflows its measured area.
3. `gameGetCellGap` puts half of each block gap, in whole device pixels, around the drawn cell, inside its `Pressable`, so a press in the gap selects the nearest cell on every platform. Never use `hitSlop` for it: react-native-web ignores it. Numpad digits use `PanelControlConstant.hitSlop`, half the smallest numpad gap.
4. `useReduceMotion` combines the OS setting (`SystemMotionProvider` subscribes to `reduceMotionChanged`) with the `motionPreference` setting (`system` | `full` | `reduced`). Use it instead of Reanimated's `useReducedMotion` so the player override is honored. `RootProviders` turns Reanimated's own system check off with `ReducedMotionConfig` before the first screen mounts, because it would stop every animation of a player who chose `full`; so nothing else reduces an animation that skips `useReduceMotion`. Gated animations must still leave the state legible: selection colour changes instantly rather than fading, and a placed cell shows a static `FieldCellSuccessOutline` instead of the animated ring, in the digit's colour, because the selection colour cannot be seen on a selected cell. A wrong digit shakes the selected cell and outlines it in `danger` for about a second (`triggerMistake`), only the outline with reduced motion; the digit itself never reaches the board.
5. `calmMode` hides every score surface (in-game metric strip, pause stats) and swaps the winner hero for `WinnerCalmResultHero`, which reports the move count instead of a score. Scores are still recorded, so history and personal bests survive turning calm play off.
6. `BoardLines` is the only place that draws board lines: one vector layer above the cells of `Field`, `ReplayField`, `ImportBoard` and the pause screen's `PauseScreenBoardPreview`, which marks filled cells but never shows their digits. Cells have a fill and, at a block corner, a radius (`gameGetCellCornerRadius`), never a border: two border colours on one cell meet in a diagonal cut. With a gap each 3x3 block is a rounded tile with its own frame; without one the block frames touch and an outer frame gives the board edge the same width. The layer starts a whole device pixel outside the board, so it rounds to the same pixel as the cells, and it stays above a pulsing cell (`zIndex` 2), whose fill would hide its lines. The pulsing cell is raised in an animated style, never through React state: on Android the rows are flattened, so a React reorder in the commit that ends the game makes Fabric insert the cell twice and blanks the app. A solved cell pops its digit, not its box, because the box would slip under the frame.

### Pause and result screens

1. Pause, win and loss are built from the same parts: `GameResultPage` (scrolling content above a fixed `ScreenActionBar`), `GameResultHero` (icon, title, outlined descriptor), `GameResultNote` (one plain line, such as a personal best), `CompletedGameMetrics` and `UkraineSupportCard`, which is the last block above the buttons. Change the shared part, not one screen. The hero hides its icon on short screens, so the main action, the numbers and the support card stay in view, and all three icons are plain glyphs on the same grey disc; a win pulses around it. Its descriptor has the page background, so confetti passes behind it, and shrinks to stay on one line. A win reads "Clean win" without mistakes and hints and "Completed" otherwise; hints are counted in the metrics below. `ChromeScrollPage` and `GameResultPage` take a `backdrop` that is drawn behind the content: a win passes `WinConfetti`, which never covers the result and does not run with reduced motion. `ChromeScrollPage` pins the bar to the bottom on every width and centres the content above it on wide screens. A result screen shows only the strongest technique (`CompletedGameTechniqueSummary` with `variant="result"`); history rows show three. Its row keeps its height before the technique is known, so nothing below it moves. Hints used are a third value beside Mistakes and Time.
2. The main action is always the wide button in the middle of the bar: Continue on Pause, New puzzle after a win or a loss (Challenge after a recorded challenge). Share sits before it and Home after it. New puzzle starts another board with the same settings, so it carries no "again" wording or restart icon. After a loss the labelled `RetryPuzzleButton` right above the bar starts the same board from the beginning; a retried daily keeps its day number. The loss shows the same metrics as a win, but no technique.
3. A rating is always written by `getLevelRatingText` with its scale: "Easy · SE 2.3".
4. A score is always written with `new Intl.NumberFormat(i18n.locales)`, never `String(score)`.
5. `GameTechniqueBadge` names the technique of the last placement for a few seconds and is hidden while a hint is open; a mistake or a hint dismisses it until the next technique, so nothing above the board competes with them. The mistakes value turns to the danger colour when the next mistake ends the game.

### Hints

1. The hint feature is a teaching device, and every committed hint makes progress. `HintButton` runs `findHintStepScript(engine.Sudoku, snapshot.eliminatedCandidates, snapshot.hintEliminationStreak)` from `@suuudokuuu/field-core` through `useHintSearch`, and so does Apply & next. A forcing-chain hint can take several hundred milliseconds on a slow phone, so the search runs in a fiber that first sleeps `LoaderPaintDelayMillisecondsConstant` so the button's loader (accessibility label "Finding a hint" on `HintButton`, the busy Apply & next button in the panel) paints, then searches synchronously. Apply & next applies its script inside the same fiber, right before the search, so the panel never closes between the two hints. Unmounting the button interrupts a search that has not started yet. A chain that reaches a placement within the search budget still ends in exactly one digit. If the search cannot reach a placement but finds an elimination, the hint teaches that first deduction, up to six elimination-only hints in a row before it reveals a digit instead. Continue commits it and computes the next hint from the progressed candidate context, including when pencil notes and auto candidates are off.
2. The hint card has a header (the name of the technique the current page teaches, in sentence case on up to two lines: the first deduction's technique on the technique and pattern pages, then each walkthrough step's own technique, so a Naked Pair → Naked Single hint reads Naked Pair until the placement page; below it, only when the hint chains more than one technique, the techniques that follow, each prefixed with an arrow in the reading direction (`HintStepNarrationSelectorsEnum.TECHNIQUE_CHAIN`); both lines cap their font scale at `CompactMaxFontSizeMultiplierConstant` so they never take the narration's room; the step label `Step X of Y`, when there is more than one page; and a 44pt "Close hint" button), the current page, and one stepper row: `Back · Show answer · Next`, whose button names carry no arrow glyphs. The technique name has the heading role, and its header row takes keyboard focus once the card's entering animation has run (`tabIndex={-1}` plus a mount effect that focuses it after `HintPanelEnterDurationMillisecondsConstant` and clears the timer on unmount, because the web entering animation keeps the card unfocusable until it starts and React Native Web's merged refs never run a ref callback cleanup), so web keyboard users start inside the card and Tab reaches Close hint first. When the card closes by any path (Close hint, Escape, or a placement), `HintButton` focuses itself on web once the hidden controls are interactive again, so focus never falls to the page body; native focus is untouched. Pages come from the engine (`snapshot.hintPageIndex`, `hintPageCount`): the technique level, the pattern level, then one walkthrough page per step, with long chains and forcing branches split into link pages. Back calls `engine.hintBack()` and is disabled only on the first page. Next calls `engine.hintNext()` and carries the "Reveals more of the hint" accessibility hint only while `snapshot.isNextPageCharged` is true. On the last page Next is replaced by the one primary action: Place {value} (`applyStepScript`) or Apply & next for elimination-only hints, which computes the next logical hint at level one. A 44pt Show answer link sits between Back and Next on every non-final page, wraps at the compact font scale without shrinking, and calls `engine.hintSkipToEnd()`. At font scales above 1, Show answer takes a full-width row above Back and Next. A Guess (reveal) script is a single page with its sentence and Place {value}, and no stepper. There is no separate Reveal button.
3. Logical hints start at `HintLevelEnum.TECHNIQUE`, including the next hint after Apply & next. `HintLevelNarration` names the region from `buildStepScriptState(...).hintRegion` ("Look at row 1."): a row, column, or box, or the target cell (`r4c8`) when the deduction spans regions; the technique name is only in the header. For a naked or hidden pair, triple or quad, `gameGetSubsetNudge` also states the shape of the pattern with `plural` ("Look at row 1: 2 cells there can hold only the same 2 digits."), and on the pattern and strike pages `gameGetStepNarration` states the conclusion first and short ("6 and 8 must go in r1c2 and r1c8: those cells can only be 6 or 8.", then "So 6 and 8 cannot go anywhere else in row 1."), joining lists with `gameFormatList` (Hermes has no `Intl.ListFormat`). The board carries the per-cell detail: the whole region shows its candidates, and a cell's accessibility label lists struck candidates as "crossed out". The region comes from field-core's `getDeductionRegion`, the same function the board uses, so text and board cannot disagree. Every cell name in hint text and chain blocks uses that one `r4c8` format (`gameGetCellName`). At the pattern level `gameGetPatternNarration` names the digits and the effect without marking the target: eliminations reuse the walkthrough reveal sentence of the first deduction, singles name the digit and the unit, and forcing hints ask to assume the first branch's assumption (or each highlighted possibility) and follow what it forces. The board tints that region (`regionCellKeys`) at the technique level and only the pattern cells (`patternCellKeys`: the trimmed witness for forcing families, the filled cells that block the digit for a hidden single) at the pattern level, with one soft accent tint, mixed from `surface.raised` for blank and filled cells alike, never a solid fill: in dark Classic it stays darker than the row highlight. Chain and branch pages render only the links revealed so far (`revealedImplicationCount`): the panel shows the newest four links (`HintVisibleLinkCountConstant`) with a "Link n of m" line and the outcome only once every link is revealed, and the board witness draws the same window of links with the newest link emphasised, so a 26-link chain never floods the board: each revealed candidate is a bold badge about 45% of the cell at its candidate position, kept inside its cell, and when one cell holds several badges (`gameGetWitnessBadges`) they shrink to about a quarter of the cell and spread to the candidate grid so they never overlap, the newest link (and the forcing assumption, whose cell is also outlined) a solid fill of the accent composited over the raised surface with whichever of `text.primary` or the surface color contrasts more, and earlier links outlined. `buildStepScriptState` takes `snapshot.hintLevel`, and the witness overlay draws its links only up to `snapshot.revealedImplicationCount`, so the board shows only what the current page reveals.
4. Playback is engine state: `engine.startStepScript`, `hintNext`, `hintBack`, `hintSkipToEnd`, `applyStepScript` and `stopStepScript`. `HintPanel` renders `snapshot.stepScript` and the current page (`stepIndex`, `hintLevel`, `revealedImplicationCount`); `@suuudokuuu/field-core`'s `buildStepScriptState` folds the played prefix of the script into pattern cells, revealed candidates and struck candidates that `Field` feeds into the existing cell highlight and candidate rendering. Every cell in the page's `candidateCellKeys` shows its full candidate set (grid candidates minus committed eliminations) even when Show all candidates is off and the cell has no notes, so every candidate a hint names is on the board and the strike of an elimination-only hint visibly crosses out a real candidate. Other cells keep the player's own candidate display.
5. Applying a hint calls `CurrentRunService.hint` with the script eliminations and then `engine.applyStepScript()`, which records the eliminations, removes their pencil notes and places the digit when present. Place and Apply & next charge one hint level, and Place fires a light haptic. Only the placement page names the digit, so the earlier pages do not give the answer away. The placement flows through the normal `moveApplied` event, so scoring, the timeline cell event and its technique classification are identical to a manual placement of the same value.
6. Walkthrough playback is ephemeral. Committed eliminations survive quitting and resuming through the current-run mirror; the script and slide index are never persisted. Abandoning a script discards its uncommitted steps. The script lives on the root `GameProvider` engine, so pausing (which replaces the game route) keeps the open hint on the same level and slide, and resuming renders it from the snapshot without charging again. Going Home keeps it too. Leaving a challenge run calls `engine.stopStepScript()` explicitly, and a new game builds a new engine with no script.
7. Prose never lives in `@suuudokuuu/field-core`. `gameGetStepNarration` maps a step plus its structured narration payload to a Lingui message: the reveal step explains the WHY per technique (a naked single names the digits its cell sees, a hidden single or full house names its row, column, or box by number, and pointing and box-line reductions name both their box and their line; box numbers come from `getBoxNumber`, rows first, never `cell.group`), and strike and place steps narrate their own action. A strike names each cell with its own digits (`r3c7 cannot be 8; r5c7 cannot be 6`). A strike that removes the assumption of a forcing branch ending in an empty cell or an assignment conflict states that refutation instead (a no-position contradiction names the outlined unit, which only the branch page outlines, so it keeps the generic sentence) (`If r8c4=6 → r5c5 runs out of candidates. So r8c4 is not 6.`), so the last page of an elimination hint, where Show answer lands, gives the conclusion with its reason. No narration message interpolates a technique name: inflected locales cannot decline it, so the name lives only in the header. When a placement follows eliminations in the same hint, the engine drops the single's reveal page and the placement page states the result instead (`Only 5 is left for r1c7, with 6 and 8 gone.` for a naked single, the single's own sentence otherwise), so a subset → single hint takes four pages. Without such an elimination it repeats the reveal sentence, so the last page always says why; the button names the digit to place.
8. `HintButton` is the only gate. It renders `null` during a challenge run, and on `Nightmare`, `Hell` or `Infinity` unless the player turned on `allowHintsOnHardDifficulties` in the guidance settings. Those three tiers are the challenge tiers, so the button is hidden rather than disabled — a disabled control with an explanation is weaker than an honest absence, and the setting is where the explanation belongs.
9. `HintPanel` has the technique header, close control, the current page with scrolling narration, and the stepper row. It enters with a 200ms fade and 8pt rise (only the fade on the web, where a custom entrance pins the card in place), exits with a 150ms fade, animates height changes with a 200ms linear layout transition and fades each new page in over 150ms; with reduced motion only the opacity fades remain. Structured chain witnesses render wrapping candidate blocks in `surface.subtleText` on `surface.subtle`, the theme pair that meets WCAG AA in every built-in theme; the newest link has an accent border and earlier links a `surface.border` one, never a reduced opacity that would drop the text below AA, and contradictions use danger colors. Witness blocks have one short visual sentence beneath them; the full chain narration remains the sentence's accessibility label and spoken announcement. The board geometry never depends on the hint: the card replaces the controls region instead of taking space from the board. `GameScreen` measures the top of the controls region with one `onLayout` (the tools slot on compact layouts, the side panel's input area on wide layouts) and renders the card as an absolute overlay anchored at the top of that region (spacing.md under the board on compact layouts, the top of the side input area on wide layouts) that grows down to the bottom of the region. The card has no fixed height: it sizes to its content, is capped by the region, and only the narration scrolls when it overflows. On compact layouts its bottom gap is max(safe-area bottom, spacing.md) + spacing.md and its side gaps are safe-area insets + spacing.md. The room the card needs beyond the tools and numpad is `gameGetControlsSlackHeight(fontScale, screenWidth, screenHeight)`: it keeps at least `SpacingConstant.xl` (`sm` on short screens) plus footer growth and reserves additional space when the numpad height would leave less than `gameGetHintMinHeight(fontScale, screenHeight)` plus panel gaps. That minimum budgets the header, footer and three scaled narration lines, two on short screens and with larger text, where the narration scrolls so that the board stays large. The reservation lives in the tools slot and the board geometry's reserved height above the tools row. The hint region also caps its top against its measured available height and this minimum, including in wide side panels. The tools row sits spacing.sm above the numpad, the numpad panel is exactly the numpad height pinned to the bottom of the screen, and all remaining height goes to the spacer above the board, so the board sits low and within thumb reach. On compact layouts the board area has a 2pt side margin, so a width-limited board fills the screen width. While a hint is open, `GameInputTools` and `GameNumpad` keep their layout boxes but render with opacity 0, `pointerEvents="none"` and `HiddenFromAccessibilityPropsConstant` (hidden from screen readers and `inert`, so on web Tab cannot reach them either), so nothing reflows and the hint button cannot start a second, charged hint. The wide-layout actions stay visible and usable below the card.

### Hint scoring policy

1. Every revealed hint level costs `hintCoefficient` (0.125) of one plain correct placement at the current difficulty and max-mistakes setting, floored at `correctMinValue`. A logical hint has up to four levels (technique and region, pattern cells, walkthrough, placing the digit), so a fully played hint costs half a placement before the floor. `HintButton` charges level one through `CurrentRunService.openHint`, which also appends the Hint marker. Next charges one more through `CurrentRunService.revealHintLevel`, only when `engine.hintNext()` returns `true` (a level never shown before for this script), Show answer charges once per level `engine.hintSkipToEnd()` reports, so going back and forward never charges twice, and Apply (`CurrentRunService.hint`) charges the last. Dismissing keeps the charges already made. A Guess reveal costs one level only on Apply. Nothing new is persisted: the charge lands in the run's existing score. `SudokuScoring.calculateHintPenalty` reuses the same difficulty and hardcore multipliers as `calculate`, so the cost scales with the rest of the model. The first and the last page of a hint say what it has cost so far and what it costs with its final move (`HintCost`); calm mode hides that line with the other score texts.
2. The magnitude is anchored to a mistake. A mistake is a permanent `mistakesCoefficient` (5%) tax on every remaining placement, so a mid-game mistake on a Medium board drains roughly one placement's worth of score. A full four-level hint is therefore about half a mistake, paid once and without compounding, and a nudge costs a quarter of that.
3. Opening a hint appends a `TimelineEventKindEnum.Hint` marker, applied or not, so a run that read a hint is never clean or a personal best. The enum is append-only because encoded challenge and handoff payloads carry the numeric codes.
4. An undo costs `undoCoefficient` (0.25) of the same placement, on top of returning the points the undone placement earned. It is priced below a hint because it reveals nothing; the return is bookkeeping rather than a penalty, so a replayed cell can never be paid for twice. Both fractions are documented in the Assists section of the scoring screen.

## Move Classification

Every correct placement is classified exactly once by `classifyTimelineMove`, against the board as it was before the move, but never on the tap path. `useGameEngineEvents` saves the placement first, so the board, haptic and success animation never wait on the technique scan, then classifies it in a deferred task and attaches the result with `CurrentRunService.classifyMove`, which labels the latest matching unlabeled Cell event and counts the technique. A placement undone before its classification arrives simply stays unlabeled. The `completed` handler and the effect cleanup flush pending classifications first, so the final move is labeled before `CurrentRunService.finish` encodes the run. The result rides the timeline event as `technique`, and `gameStateToString` writes those techniques into the encoded state as the encoder's technique trailer, so a finished game keeps its labels without a migration: `encodedState` is opaque to the persisted shape, and a record written by an older build simply lacks the stream.

Consumers therefore prefer the stored technique and only fall back to re-deriving it:

- `getRunTechniqueEvents` returns the stored stream when the decoded timeline carries one, and replays through `TechniqueManager` only for legacy records. The completed-game chips, the rival arsenal on the challenge accept screen, and the rival run summary all go through it.
- `getSudokuAtStep` shows the stored technique for the replayed step and reclassifies only when it is missing.

`interactiveTechniqueOrder` from `@suuudokuuu/techniques` is for classification that has to answer inside a frame, not for every derivation:

- `classifyTimelineMove` uses it. It runs in the task right after the tap that plays a cell, so the full registry would still block the JS thread for most of a second on a hard board.
- `getSudokuAtStep` uses it for the one step being scrubbed, for the same reason.
- `getRunTechniqueEvents` uses it too, through `classifyTimelineMove`, for the legacy-record fallback: a move without a stored technique is reclassified on the interactive ladder.

That split matters because the interactive ladder is a fidelity trade, not a free win. A move that only an AIC or a forcing chain could justify records `Guess`; measured over twelve replayed Infinity games that is about 7 % of moves. Nothing else changes meaning, so scoring, challenge tiers, and the technique tiles keep theirs.

The trade also does not pay off in a bulk replay. Replaying the 59-move Nightmare rival of `08.challenge-accept-preview` took longer on the interactive ladder than on the full registry (198 ms against 139 ms when the split was made), because a move the full ladder settles at `AIC` instead falls through the whole direct pass and then the whole enabling pass. Only the hardest boards invert that: a 60-move Infinity replay took 0.6-1.4 s full against 0.3-0.5 s interactive, for legacy records only. Rating and solving still use the full registry.

## Import

The import sheet offers native document scanning, web camera capture, Photos on every platform, text paste, web image paste, and manual entry.

1. **Reading an image.** `importScreenReadGrid` in `use-import-image.hook.ts` is shared by every platform: it reads the whole image at 768 px and recognizes it, and when `grid-vision` answers `LOCATED` it reads that `closerRegion` of the original at 768 px and recognizes again, so a board that is small in a tall screenshot is read at the source's resolution. If the closer read fails or finds nothing, the overview is read in full. The `import-screen-open-image` platform pair only decodes the image once and returns pixels for a crop; on native the crop travels as a JPEG at quality 0.9, because decoding it in JavaScript is a fifth of the scan time.
2. **Repair.** The recognition goes through `repairRecognizedPuzzle` from `puzzle-forge`, called directly after recognition: it costs a few milliseconds on Hermes, and at worst about 0.3 s, on the same thread as the recognition. It splits printed clues from player entries. When the clues conflict or have no solution it tries the classifier's other digits, likeliest first and only those the classifier gave at least 1% of the read digit's probability, and keeps the first change that leaves exactly one solution. When the clues alone have many solutions it moves one entry back to the clues if that gives exactly one solution, because a printed clue read as an entry is the usual cause, and only when no single entry is enough does it treat every digit as a clue. A changed cell is marked for review.
3. **Play.** Only clues are assessed, and entries matching the solution are replayed and saved as run progress before Play opens the game.
4. **Layout contract.** Nothing on the sheet moves or resizes while the player selects cells, types, changes a digit's kind or deselects, and the board, status, pad and Play keep the same box across sources, typing, paste and scan review. The geometry depends only on the frame and the font scale: the sheet opens at one detent sized for the scanned-board layout and keeps it for every state; the board side is calculated from the frame before the board first renders, so the first board frame is already the settled one. The header keeps a 44x44 back-chevron slot at its start in every state, so the title never moves. Below the board the status slot reserves the status line, up to two guidance lines (one on compact frames) scaled by the font scale, and one 44 pt row that holds the legend for a scanned board, or the entry-kind control while a scanned digit is selected; the reserve is fixed, so longer text never moves the board. The pad is always shown above Play and only dims and disables while no cell is selected, so the board stays centred with no empty gap. The source picker's error and recovery hint sit in a reserved slot under the buttons. Every key, segment and the back button is a Pressable whose own box is at least 44x44, with the smaller painted pill inside it, never `hitSlop`: a touch outside a parent's bounds is not delivered on Android. Frames under 700 px tall use the compact sizes, and the column is never narrower than 240 px so the pad keys keep 44 px. On the web panel the calculation is exact and only adds the grabber's height. A native form sheet is shorter than the window (`react-native-screens` resolves a fraction detent against the sheet's own maximum), so there the detent is taken against the window height minus the top inset and the calculated sheet height is capped by the one measured on the scroll view; never wrap the sheet's children in another view to measure them. The scroll view always grows to fill what the header and the dock leave, and the dock takes a computed height: a scroll view with a fixed basis beside a growing dock collapsed to zero height on Android and iOS, which hid the board. Never size the board, the slot or the dock from content that changes with the selection. The scroll area scrolls only when the frame is too short for the smallest board, and then only to keep the selected row visible. The stillness test in `tests/web-tests/specs/23.import-puzzle.spec.ts` pins this at four sizes.
5. **Review.** After a scan the first cell marked for review is selected; an edit on a scanned board moves to the next marked cell or stays put, while a typed board advances to the next cell.

## Routing And Deep Links

1. Expo Router routes live under `src/app`.
2. Shared puzzle links enter through `shared/[url].tsx`.
3. `/play?difficulty=<DifficultyEnum value>` is the landing's tier deep link. `(tabs)/play.tsx` validates it with `DifficultySchema` and stores it as `lastGameDifficulty`; it never starts or replaces a run, and an unknown value is ignored.
4. Keep `suuudokuuu://` and associated domain behavior working when touching app config, router files, encoder payloads, or sharing hooks.
5. `src/app/+native-intent.ts` is the only reader of `getLinkingURL` on Android. expo-router reads the launch intent there and loses a link that arrives while the app starts, so this file takes the latest stored link once, and `RootStack` holds later links until the router can open them.
6. Prefer route files that delegate to screen components instead of embedding large screen logic directly.
7. The settings option sheets and the rating explainer are routes wrapped in `SheetFrame`. On iOS and Android they are react-native-screens `formSheet` presentations whose detents and background `SheetFrame` sets through `sheetAllowedDetents` and `contentStyle`. `SheetFrame` renders no view of its own on native, because react-native-screens resizes a form sheet's scroll view only when it is the first child of the sheet, or the second after a `collapsable={false}` header; wrapping them in another view breaks the iOS layout; expo-router has no web form sheet, so on web they are `transparentModal` routes and `sheet-frame.component.web.tsx` draws the backdrop, the panel and its close button: a bottom sheet on phones, a centred card once the viewport leaves room on both sides. The panel is as tall as the first detent, or as tall as its content up to the last detent when the route passes `isContentSized`. The import sheet does not, because its layout contract needs a fixed frame.

## i18n

1. Use `t` from Lingui macros for string props, alerts, toasts, labels, and non-JSX strings.
2. Use `<Trans>` for direct JSX text children.
3. Do not pass `<Trans>` where a component prop expects `string`.
4. Prefer `<Trans>` in JSX: `<Trans>Score</Trans>` instead of `{t\`Score\`}`.
5. Use `plural(...)` from Lingui macros for count-sensitive user-facing text instead of concatenating counts with fixed singular/plural labels.
6. Do not call `i18n.t()`. Use `t`, `<Trans>`, `msg`, or `plural` macros so extraction stays static.
7. After text changes, run `bun run i18n:sync`.
8. Before finishing i18n work, run `bun run i18n:check` from the repo root.
9. Keep every locale's `messages.po` and compiled `messages.ts` under `src/i18n/locales` in sync.

## Vercel Web Deploy

1. `vercel-functions/api/beta/*.ts` and `@suuudokuuu/mcp-app` expose web-standard `{ fetch }` endpoints. `vercel-functions/shared/create-node-handler.util.ts` adapts them to the Vercel launcher’s Node `(request, response)` signature.
2. `scripts/build-vercel-output.ts` (`bun run build:vercel`) emits a Build Output API v3 tree in `.vercel/output`: `static/` composed from the Expo web export and the `@suuudokuuu/landing-app` static export, esbuild bundles for `functions/api/beta/<name>.func` and `functions/api/mcp.func`, and `config.json`. It needs both `dist/index.html` (`bunx --no-install turbo run export:web --filter=@suuudokuuu/game-app`, which also builds the MCP widget) and `apps/landing-app/out/index.html` (`bun run turbo run build --filter=@suuudokuuu/landing-app`).
3. `vercel.json` stays the single source of truth for routes; the build script reads them from it. Its `hit` rule serves the content-hashed files under `/_expo/static` and `/assets` as `immutable`, so a repeat visit reads them from the browser cache without a round trip per file.
4. CI deploys the prebuilt tree with `vercel deploy --prebuilt` from `apps/game-app`, so the functions are never installed or compiled on Vercel.

### Same-domain split with the landing

1. `www.suuudokuuu.com` serves the landing at `/` and at every content path; the game SPA keeps its own paths on the same domain.
2. The Expo export is copied to the static root except for `index.html`, which becomes the SPA shell at `static/_app/index.html`. The landing export is copied on top, so the landing owns `/index.html`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` and `_next/**`, while the app keeps `_expo/**`, `assets/**`, `.well-known/**` and `/manifest.json`. Overlapping file names are reported by the script and resolved in favor of the landing.
3. The SPA route prefixes in `vercel.json` are matched before `{ "handle": "filesystem" }` and rewrite to `/_app/index.html`, so a landing page can never shadow a game route. Everything else falls through to the filesystem and then to the landing `404.html`.
4. Landing pages are exported as `<route>.html` (`trailingSlash: false`). The build script emits Build Output API `overrides` so each one is served at its extensionless path; root `index.html` and `404.html` are excluded because they are addressed directly.
5. `/` belongs to the landing, so `/play` is the SPA entry that renders the difficulty-select home. It is `noIndex` and is also the PWA `start_url` in `public/manifest.json`. The Play tab is `(tabs)/play.tsx` on web and `(tabs)/index.tsx` on native: `FloatingTabLayout` hides the other one with `href: null`, `NativeTabLayout` never declares `play`, and expo-router redirects a focused hidden tab to the first visible one. In-app navigation to home goes through `HomeHrefConstant` (`/play` in its `.web.ts` sibling, `/` on native), so a web reload never lands on the landing.
6. When adding a game route, add it to the SPA prefixes in `vercel.json`, otherwise a direct URL hit returns the landing 404.
7. The first `vercel.json` route 308-redirects the apex `suuudokuuu.com` to `www.suuudokuuu.com`, except `/.well-known/**`: Apple and Google fetch the app-link association files from the apex and do not follow redirects, and share links use the apex.

## Web Platform Notes

1. `Alert` resolves to `@generic/util/alert.util.web.ts` on web, which maps a React Native
   `Alert.alert` call onto a single `window.confirm()`. It selects handlers by `AlertButton.style`
   (`'cancel'` versus the first non-cancel button). Never match on `button.text` — every call site
   builds those labels with the Lingui `t` macro, so text matching silently breaks in every locale that
   translates the label.
2. `enableScreens()` is called only when `Platform.OS !== 'web'` in `src/app/_layout.tsx`.
   `react-native-screens` assigns `ENABLE_SCREENS` _before_ its `isNativePlatformSupported` guard, so
   calling it unconditionally flips `screensEnabled()` to `true` on web and diverts the tab navigator
   from react-navigation's `ResourceSavingView` into `Screen.web.js`, the only component in the web
   tree that applies `hidden` + `display: none`. `enableFreeze()` returns before its assignment and is
   a genuine no-op on web, so it is guarded alongside purely for symmetry.
3. Board cells pass `tabIndex={-1}` to their `Pressable`. `react-native-web` always emits a `tabIndex`
   from `Pressable` (`0` unless `disabled`), so `focusable={false}` is silently ignored there and
   `tabIndex` is the only prop that works. Without it all 81 cells become tab stops. Cells are selected
   by click and arrow keys, and the green selection highlight is their indicator, so the
   `outline: none` rule for `[data-testid^='CellSelectors.Cell.']` in
   `shell/style/game-controls-interactions.css` removes a ring that could never track the real
   selection anyway. Tab therefore moves between genuine controls (numpad, candidate input), which keep
   their themed `:focus-visible` ring. `tests/web-tests/specs/13.cell-focus-ring-alignment.spec.ts` pins
   both halves of this.
4. Blurred chrome on web (the published `EdgeFade` layers, the `FloatingTabBar` `BlurView` surface)
   is recomposited by `useBackdropRecompositeRef` from `chrome/hook/use-backdrop-recomposite-ref.hook.ts`,
   which attaches `backdropRecompositeRef` from `chrome/util/backdrop-recomposite-ref.util(.web).ts`. The
   published chrome primitives own no such hook, so the page ref lives on the outer `View` of
   `ChromeScrollPage` and `CollapsibleChromePage`, which contains every chrome blur layer of that screen; the
   tab bar keeps its own ref on the existing anchor. Do not introduce a new wrapper View inside the tab
   bar for it, which would change tab bar layout.
5. `react-native-web` ignores `accessibilityState`. A button with a state spreads `getWebButtonStateProps(accessibilityState)` from `chrome/util`, which is empty on native and on web gives `checked` or `selected` as `aria-pressed` on `role="button"` (`togglebutton` and `aria-selected` are not valid there) and `disabled` as `accessibilityDisabled`, because `Pressable` overwrites `aria-disabled` with its own `disabled` prop. A disabled web button also leaves the tab order. `game-controls-interactions.css` makes the content of a dead digit inert, so that a click on it reaches no ancestor and the selected cell stays selected.
6. The web tab bar follows the ARIA tabs pattern in `shell/component/floating-tab-list.component.web.tsx`: one Tab stop on the
   selected tab, arrow keys, Home and End move focus, and Enter or Space opens the focused tab.

## Web Initial Load

1. The first paint comes from a static splash in `public/index.html`, not from React. `+html.tsx` is
   only used by static rendering and does not affect the `single` output. Keep the markup, its inline
   CSS, and the `#app-splash` id in sync with
   `shell/util/hide-app-splash-screen.util.web.ts`.
2. The splash is removed by the `shell/util/hide-app-splash-screen.util(.web).ts` pair. `BootGate`
   calls it once the settings and current-run atoms have loaded or one has failed. Both wait on the
   boot atom in `storage/store/database-boot-atom.store.ts`, which activates the stored
   `settings.language`, so neither platform renders a frame in the wrong locale. Read the
   language from the settings row there, never the OS locale: the boot atom has already settled
   migrations by then, so the persisted choice is the authoritative one. Later language changes are
   activated by the language option sheet.
3. Only the `en` catalog is bundled eagerly; the other twelve are `import()`ed per locale. Activate
   languages through `i18nActivateLanguage`, never `i18n.activate`, or the catalog will be missing.
   It no-ops when the requested locale is already active and discards a load whose locale has since
   been superseded, so overlapping switches cannot resurrect an older choice.
4. `expo.web.output` must stay `single`. `react-native-unistyles` v3 has no SSR support, so `static`
   fails the export while building the route manifest.
5. The web export puts every route in its own chunk. A route whose chunk is missing first commits a
   Suspense fallback, and React holds the reveal for 300 ms, so a screen that must open at once needs its
   chunk in memory. `preloadAppScreens` imports the game, pause, result and tab routes two seconds after
   boot; importing a route module does not mount its screen, unlike `router.prefetch`, which would reset
   the current run. `warmBootModules` in `index.ts` evaluates the large libraries of the entry chunk one
   timer at a time (web only), so the browser can paint and react between them; a new large library that
   start-up needs goes into its list.
6. Do not enable `EXPO_UNSTABLE_TREE_SHAKING`: it dropped the former `expo-sqlite` web worker chunk,
   and the `sqlite-opfs.worker` chunk is created the same way, so the web database would break.
7. Import icons as `lucide-react-native/icons/<kebab-name>`, never from the package root. The root
   barrel pulls all 1744 icon modules into the bundle.
8. The two Inter weights live in `assets/fonts` as subsets of the `@expo-google-fonts/inter` TTFs
   covering Latin, Latin Extended, Greek, Cyrillic and every non-ASCII character in the app catalogs,
   with the default OpenType features plus `tnum`. Arabic, Devanagari, Bengali and CJK text falls
   back to the system font, as it did with the full files. Regenerate them with `pyftsubset` when a
   catalog adds a symbol outside those ranges.
9. Import `reanimated-color-picker` components by their `lib/module` path, never from the package
   root. The barrel pulls every panel and slider, and with them about 450 KB of unused PNGs.
   `src/reanimated-color-picker.d.ts` maps each deep path to the barrel's types.
10. Keep `@babel/traverse` at 7.29.13 in `bun.lock` until the `react-native-worklets` plugin supports newer
    versions. They mark every import as non-constant, so `importForwarding` silently skips
    `@suuudokuuu/puzzle-forge`: an imported puzzle "could not be checked", and generation falls back to the JS
    thread. The `25.import-puzzle` e2e test catches it.

## Error Handling

1. Use `getErrorMessage(error)` for unknown errors.
2. Keep user-facing error messages localized.
3. Avoid catch-and-ignore unless the failure is intentionally recoverable and the caller has a clear fallback.

## Verification

After app changes, run from the root:

```bash
bun run typecheck --filter=@suuudokuuu/game-app && bun run lint
```

The type check script of this package is still called `ts`, because its scripts are part of the native fingerprint. The root `typecheck` runs it.

Run `bun run test` from the root when scoring, persistence services, or other domain logic in `progress` changes; the app itself has no unit tests. Run the e2e suite (`e2e/AGENTS.md`) when routes, selectors, deep links, sharing, or end screens change.

## Running On A Local Simulator

1. JavaScript and TypeScript changes need only Metro. Do not run `expo run:ios` for them.
2. Start Metro from the worktree you are editing, then confirm the port it actually bound. It does not always land on 8081, and the dev client remembers whatever port it used last. A port mismatch looks exactly like "my changes did nothing", so check the port before suspecting the build or the worktree.
3. Verify Metro is serving before debugging the app: `curl -s -o /dev/null -w '%{http_code}' http://localhost:<port>/status` returns 200.
4. Both the release and dev builds register the `suuudokuuu` scheme, so `simctl openurl` with the dev-launcher URL is ambiguous and may reach the wrong app. The reliable route is to launch the dev client directly and use its own UI:

```bash
xcrun simctl terminate booted com.vitalyiegorov.suuudokuuu
xcrun simctl launch booted com.vitalyiegorov.suuudokuuu.dev
```

Then tap **Enter URL manually**, type `http://localhost:<port>`, and tap **Connect**. The launcher's "Recently opened" list shows which port the client used previously.

5. The dev client resumes a cached bundle when launched plain, so an unchanged screen does not prove Metro is unreachable. Metro logging no bundle request is the signal that nothing fetched.
6. Native rebuilds work through `bun run ios`, `bun run ios:device` and `bun run prebuild`, which pin `LANG` and `LC_ALL` to `en_US.UTF-8`. Only native dependency or app-config changes need that path.
7. Do not call `expo run:ios`, `expo prebuild` or `pod install` directly unless the shell exports a UTF-8 locale. With `LANG` unset, Ruby resolves the filesystem encoding to US-ASCII, `Dir.pwd` comes back as ASCII-8BIT, and CocoaPods dies in `Pod::Config#installation_root` with `Unicode Normalization not appropriate for ASCII-8BIT`, which then fails `xcodebuild` with "sandbox is not in sync with the Podfile.lock". Prefer the package scripts, which already set the locale.
