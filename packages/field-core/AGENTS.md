# Field Core Package

Headless, framework-agnostic sudoku field engine. Owns every piece of interactive field state that used to be split across the `Sudoku` instance, the app Redux game slice, and screen-local selection. Consumed by the React Native app, by `field-dom`, and by the landing technique embeds. Dependency chain stays acyclic: `field-core → techniques → generator`.

## Commands

```bash
bun run build              # Build ESM + CommonJS
bun run build:esm         # TypeScript -> ESM /dist/esm
bun run build:cjs         # TypeScript -> CommonJS /dist/cjs
bun run test              # Unit tests
bun run test:coverage     # With coverage report
bun run ts                # TypeScript check
```

## Ownership Boundary

The engine owns interactive field state:

- The `Sudoku` instance as the grid of record, plus selection and cell navigation.
- Candidates/notes keyed by `` `${y}-${x}` ``, input mode (`normal` | `candidate`), and the auto-candidates flag.
- Move application and validation, mistake counting, completion detection.
- Undo/redo of user actions (value placements and note edits). Givens are immutable.
- Step-script playback state.

The consuming app owns everything the engine deliberately does not know about:

- Scoring, the timeline event log, challenge/replay payloads, and persistence.
- Haptics, animation, routing, sound, and every rendering decision.
- Lingui text. The engine emits structured narration payloads, never prose.
- Timers and pacing. Script playback is pure state; consumers drive it.

## Structure

```text
src/
├── @generic/
│   ├── classes/typed-event-emitter.ts   # Map-typed on/emit, no `any`
│   └── types/unsubscribe.type.ts
├── field-engine/
│   ├── classes/
│   │   ├── field-store.ts               # subscribe/getSnapshot/on + snapshot cache
│   │   ├── field-history.ts             # undo/redo cursor over history entries
│   │   ├── field-hint-pages.ts          # hint pages, current page, highest revealed level
│   │   └── field-engine.ts              # Public engine API
│   ├── interfaces/                      # Snapshot, options, serialized state, events
│   ├── types/                           # Input mode, direction, candidates map
│   └── utils/                           # pruneCandidates, getNeighbourCell, addFieldCellStates
├── step-script/
│   ├── enums/step-script-step-kind.enum.ts
│   ├── interfaces/                      # Step union members, narration, state
│   ├── types/step-script-step.type.ts
│   └── utils/                           # findStepScript, techniqueResultToStepScript, buildStepScriptState
└── react/use-field-snapshot.hook.ts     # `@suuudokuuu/field-core/react` subpath
```

## Key Concepts

### Headless store

`FieldEngine` extends `FieldStore`, which implements the `useSyncExternalStore` contract:

```typescript
readonly subscribe: (listener: () => void) => () => void;
readonly getSnapshot: () => FieldSnapshotInterface;
on<K extends keyof FieldEventMapInterface>(event: K, handler: (payload: FieldEventMapInterface[K]) => void): () => void;
```

`subscribe` and `getSnapshot` are bound instance fields so their identity is stable across renders. The snapshot is rebuilt only when state changes, so `getSnapshot()` returns the same reference between mutations — never build a snapshot lazily per call. Mutating methods must end with `this.publish()`.

`snapshot.cellStates[y][x]` is everything one board cell shows: its `content` (value, candidates, selected, wrong) plus highlights and hint marks. `addFieldCellStates` keeps the previous object for a cell, and separately for its `content`, when nothing in it changed. A renderer can therefore subscribe each cell to its own state and re-render only the cells that look different.

### Events

`moveApplied`, `mistake`, `completed`. Events exist so the app can drive scoring, the timeline, and haptics without the engine knowing they exist. Do not add engine state for anything an event can report.

### Serialization

`serialize()` returns `SerializedFieldStateInterface`, which is directly accepted by the `FieldEngine` constructor. The grid uses the existing `Sudoku.toString()` format and must never change shape — app persistence, sharing, and replay all depend on it. Engine-only state (candidates, eliminated auto-candidates, input mode, auto-candidates, mistakes) lives beside the grid string, not inside it. Undo history is session-only: it is never serialized, so a rehydrated engine starts with `canUndo` false.

Undo rebuilds the `Sudoku` instance from the stored grid string, so `engine.Sudoku` is not a stable reference. Read the board through the snapshot or re-read `engine.Sudoku` after every mutation.

`eraseValue(cell)` clears a player entry through the same history and clears deductions made with that entry present. When hydrating saved progress, pass `originalPuzzleString` to identify the givens.

### StepScript

A technique-agnostic, ordered list of primitive steps: `RevealCandidates`, `StrikeCandidates`, `PlaceValue`. Every step carries a `narration` payload of `{ technique, cells, values, placement? }` — a structured slot the consumer renders into localized text. Never put prose in this package.

`techniqueResultToStepScript` maps a `TechniqueResultInterface` into a script. Placement results map to `[RevealCandidates, PlaceValue]` and elimination results to `[RevealCandidates, StrikeCandidates]`; a placement result that also carries eliminations maps to `[RevealCandidates, StrikeCandidates, PlaceValue]`. The reveal step highlights `patternCells` (the technique's reason cells; for a naked single only the target and the first filled peer of each digit it sees, at most nine cells; for a hidden single its `blockingCells`, the filled cells that rule the digit out of the unit's other blank cells, falling back to the unit when eliminations alone did it), while `narration.cells` keeps the reason cells so narration and the hint region still name the unit but reveals candidates per cell: a placement script reveals the placement value only on the target cell, so a hidden single never paints its digit into cells where it cannot go; an elimination script reveals the pattern values on every pattern cell. `placement` on the narration payload marks placement scripts for consumers that need to phrase them differently. `findStepScript(sudoku, strategies?)` runs `TechniqueManager` and maps its result, accepting a narrowed registry so a technique page can demand one specific technique.

`findHintStepScript(sudoku, eliminatedCandidates?, eliminationStreak?)` is the hint entry point. When `findPlacementChain` reaches a placement within its budget, every chain step contributes its own slides in order and the script ends in exactly one placement. Every slide keeps its own `narration.technique`, the top-level `technique` is the first step's, and `eliminations` is the union of every step's eliminations. When the budget runs out before a placement, `findPlacementChain` first looks for a route of at most two steps to a digit from the start context or after any greedy step it already found; only when none exists does the first progressing elimination become a reveal-and-strike script, preceded by its chain or forcing-branch slides when the result carries a witness. Applying it records the eliminated candidates in engine state even when auto candidates are off; pass `snapshot.eliminatedCandidates` into the next call so Continue searches from the progressed candidate context. An elimination-only hint is shown only while `eliminationStreak` (pass `snapshot.hintEliminationStreak`) is below 6; at 6 the hint is a reveal instead, so a player never taps through more than six elimination-only hints in a row (about 50 Next taps) without a digit. The engine adds the strike steps of every applied script without a placement to `hintEliminationStreak` in the same history entry as its eliminations (a script with a placement adds nothing, even when its placement fails, and a script whose eliminations change no candidate adds no entry and nothing to the streak) and resets it on every correct placement; it is session-only, like undo history, and each history state carries it, so undo and redo restore the streak of the state they return to. Six comes from playing every twentieth Hell corpus board and the first ten Infinity boards hint by hint: without a cap the longest run was 17 elimination-only hints and 86% of runs that had one ended within six, so the cap only cuts the tail (the replay went from 21 reveals to 75 over 3,400 placements). Placement chains are not capped, because they end in a digit. If no logical elimination exists, the hint falls back to an explicit solution reveal: the blank cell with the fewest grid candidates gets its solution digit from `Sudoku.getCorrectValue`, mapped from a `SolutionTechniqueEnum.Guess` result into a highlight slide and a place slide. `findRevealStepScript(sudoku, eliminatedCandidates?, targetCell?)` provides that reveal when the player selects it instead of continuing an elimination hint: given the open hint's placement cell it reveals that cell's solution digit, and otherwise (or when the target is already filled) it picks the blank cell with the fewest candidates left after the player's eliminations. Ties go to the cell with the most blank peers, so the revealed digit removes the most candidates, then to row-major order; reading order alone put every Infinity reveal in rows 1 and 2. A hint returns `null` only on a solved board. Hidden subsets reveal, per pattern cell, only the subset digits that cell still holds (`TechniqueResultInterface.patternCandidates`), not the eliminated digits. Results that carry a `chain` reveal the chain candidates in chain order, so an AIC whose two ends sit in one cell shows those two end digits there and strikes the cell's other digits, instead of painting the eliminated digits into every chain cell; consumers read the first and last reveal candidate as the chain ends. `applyStepScript` commits every elimination as one candidate-state change and history entry before placing, so undoing an applied placement chain takes two undos: the placement, then all of its eliminations.

Script playback is engine state: `startStepScript`, `applyStepScript` and `stopStepScript`, navigated through hint pages. Starting a script clears the stale selection so old same-value and area highlights cannot compete with the walkthrough. `applyStepScript` commits the eliminations first and the placement last, so the placement's `moveApplied` event is the final thing a consumer sees.

Progressive hints reuse the same script: `startStepScript(script, hintLevel?)` takes a `HintLevelEnum` (`TECHNIQUE`, `PATTERN`, `WALKTHROUGH`; default `WALKTHROUGH`, so plain playback starts at the first step) and builds the script's pages: one page per level from the start level up to `PATTERN`, then the walkthrough pages, one per step. When the pattern page is shown, the walkthrough page of the first reveal step is dropped if that reveal is an elimination: the pattern page already says the same sentence over the same cells, and the strike page after it shows those cells plus the strike, so no two consecutive pages repeat and no level is charged for a repeat. For the same reason, when level pages exist, a placement's reveal step that directly follows a strike step gets no page: the placement page after it narrates the result of the eliminations, so a subset → single hint is four pages (technique, pattern, strike, placement). A `SHOW_BRANCH` or `SHOW_CHAIN` step with links (branch implications, or chain length minus one) is split into progressive pages: one link per page up to 6 links, otherwise groups of 4 links, the last page revealing them all. The last walkthrough page is the final placement page; placing the digit itself is `applyStepScript`. A `Guess` (reveal) script has exactly one `WALKTHROUGH` page at step 0, whatever level it was started with. The snapshot publishes the current page as `hintLevel`, `stepIndex`, and `revealedImplicationCount`, plus `hintPageIndex`, `hintPageCount` (0 without a script) and `isNextPageCharged` (the next page reveals a level never revealed for this script, so `hintNext` will return `true`), so every consumer renders the same position without holding a player of its own.

- `hintNext(): boolean` advances one page and returns `true` only when that page reveals a level never revealed before for this script; consumers charge only then.
- `hintBack(): void` goes back one page (the first walkthrough page back to `PATTERN`, `PATTERN` back to `TECHNIQUE`) and never past the first page.
- `hintSkipToEnd(): number` jumps to the last page and returns how many levels it newly revealed (0 to 2).
- The engine tracks the highest level revealed, so Back followed by Next or a skip never reports a level twice.
- The step-based methods `stepScriptNext`, `stepScriptBack`, and `stepScriptReset` move between whole steps, landing on the step's fully revealed page and skipping a step whose only page was dropped as a pattern repeat; `stepScriptReset` returns to the first page of the current level. They are for scripts started at `WALKTHROUGH` (the default): plain playback in the `field-dom` step player and the landing site. Their boolean only says whether the page moved, never whether a level was newly revealed, so a script started at `TECHNIQUE` or `PATTERN` and moved with them reveals levels the caller cannot charge for. The app hint must use `hintNext`, `hintBack`, and `hintSkipToEnd`, which are the only methods that report newly revealed levels for charging.

`buildStepScriptState(script, stepIndex, hintLevel?, revealedImplicationCount?)` shows the first deduction's named region at `TECHNIQUE` (`regionCellKeys`: every cell of the row, column, or box, or the single target cell), the first deduction's pattern at `PATTERN` (its reveal step's pattern cells; for chain families only the two chain end cells; for forcing families only each `SHOW_BRANCH` step's assumption cell, outcome cells, outcome candidate cells and common placement cell; the links are revealed on the walkthrough pages, so a chain or forcing pattern stays within a few cells), and the normal played prefix at `WALKTHROUGH`. Every level also returns `hintRegion`, so narration and board name the same region. The region comes from `getHintRegion(cells, targetCell?)` applied to the first deduction's narration cells and its own target (its placement, else its first elimination cell), never the merged chain's final placement: the shared row, column, or box of at least two cells, otherwise a `CELL` region for the target (`cell` set, `number` is the target's box). Pointing pairs and triples always name their box, because the box is where the pattern is found even though the cells also share a line. A naked or hidden subset names the unit the technique found it in: subset results carry `unitCells`, the mapper copies them onto the reveal step's narration, and the exported `getDeductionRegion` (also used by the app's narration) reads them, because a pair can share both a line and a box while being locked in only one of them. Box numbers are rows first and 1-based (box 1 top-left, box 3 top-right, box 9 bottom-right), computed from the cell position by the exported `getBoxNumber`, not from `cell.group`, which counts down columns; narration uses the same helper to name a box.

Results that carry a structured witness get explanation slides before their reveal: one `SHOW_CHAIN` slide for a `chain`, and one `SHOW_BRANCH` slide per forcing branch, played branch by branch. A branch slide carries its `branchIndex` and `branchCount`, plus the `outcomeCells` to outline and the `outcomeCandidates` to mark for its outcome. Each slide's `narration` lists the chain or the branch path (assumption, then implications) and none carries `placement`, so the explanation never marks the target or changes the script's `eliminations` and `placement`. Explanation slides are hypothetical: they never touch engine state, and applying the script commits exactly what the plain reveal, strike, and place slides would.

`buildStepScriptState(stepScript, stepIndex)` is the one shared fold consumers use to render a script's played prefix: it walks steps `0..stepIndex` into `patternCellKeys`, `targetCellKey`, `revealedCandidates`, `eliminatedCandidates`, and `placedValues` (a `StepScriptStateInterface`). `patternCellKeys` and `revealedCandidates` belong to the current deduction only: the last reveal step played, trimmed to its chain ends or forcing witness exactly like the pattern level, so the placement page of a merged chain tints the single's unit or naked-single peers and never the earlier deductions' cells. Eliminations and placements accumulate over the whole prefix. `candidateCellKeys` lists the cells whose candidates the current page talks about: none at `TECHNIQUE`, the pattern cells at `PATTERN`, plus every cell of the subset's `unitCells` on every page of a naked or hidden pair, triple or quad deduction (the technique page included), so the pattern is visible even when the player has no notes, the pattern, revealed, struck and target cells on a walkthrough page, and the revealed links (plus the outcome cells once every link is shown) on a chain or branch slide. `targetCellKey` is set only once the played prefix reaches a slide that narrates the placement, so the elimination slides of a hint chain do not mark the target early. On a `SHOW_CHAIN` or `SHOW_BRANCH` slide the state is that slide alone: `explanation` holds the step, `revealedImplicationCount` says how many of its links the current page reveals (all of them when omitted), and every other field is empty, so a branch never shows earlier slides' highlights or another branch's assumption, and stepping back restores the earlier overlay. Both `field-dom`'s `FieldBoard` and the app's `Field` call this instead of keeping their own copy of the fold.

## Rules

- Zero runtime dependencies beyond `@rnw-community/shared`, `@suuudokuuu/generator`, and `@suuudokuuu/techniques`.
- React is an optional peer dependency reachable only through the `./react` subpath. Never import `react`, `react-dom`, or `react-native` from the main entry.
- Candidate semantics must stay byte-identical to the app slice they replaced: notes append in input order, a placement clears the placed cell and intersects every blank peer's notes with the recomputed possible values.
- When auto-candidates are enabled, `getCellCandidates` returns the row/column/box-computed set minus `eliminatedCandidates` for that cell; `removeCandidate` records into `eliminatedCandidates` instead of the (unused, in that mode) notes store. This is what lets an applied step script's eliminations actually disappear from the auto-candidate display instead of only clearing the walkthrough overlay.
- `clearCandidates(cell)` empties a cell's notes as one undoable change and does nothing when the cell has none.
- The engine never throws for ordinary user input. Wrong values become mistakes, filled cells reject the move with `null`.

## Testing

- Tests live in `test/**/*.test.ts` (`bun test`), realistic boards through `Sudoku.fromStrings`.
- Step-script mapping is verified against real `TechniqueManager` output, not fixtures — narrow the registry with `createTechniqueStrategies().filter(...)` to reach a specific technique.
- `hint-levels.test.ts` covers level highlights and hint regions on real generator cells (never hand-built `group` values); `hint-pages.test.ts` covers page counts, Back/Next/skip charging, `isNextPageCharged`, and progressive link pages.
- `find-hint-step-script.util.test.ts` holds one mined board per technique the default registry emits in a hint chain, each a position where that technique is the simplest available step (the X-Chain board also carries the eliminations of earlier hints), and applies each hint through a real `FieldEngine`. Every hint loop passes `snapshot.eliminatedCandidates` like the app, or elimination-only hints repeat forever. It also covers a budget-exhausted board, candidate-state continuation, undo, serialization, and explicit reveal. `hint-progress.property.test.ts` plays hints to the end over generated Newbie to Nightmare puzzles and `@suuudokuuu/hell-corpus` Hell and Infinity samples, without notes and with pencil notes or auto candidates, and asserts every hint makes safe progress, never strikes a solution candidate, and every run ends on a solved board after one placement per blank cell.
- `hint-usefulness.corpus.test.ts` plays every hint, with eliminations, over every 20th Hell corpus board and gates the median forcing branch links (at most 8), fallback reveals (none), hints within 1.0 SE of the cheapest available step (at least 95%, using `seTechniqueRatings` from `@suuudokuuu/rating`), and the tinted cells on every page of every hint (`patternCellKeys`, `regionCellKeys` and the target, at most 14). The cap was 12 until the Hell corpus rebuild for Empty Rectangle, ALS-XZ and Sue de Coq moved board `000070090000008004042001070004000008800205009500000700070600130200800000060030000` into the sample: one of its hints routes through a 14-cell Simple Coloring, and the search before those detectors shows the same 14-cell coloring on that board. Run it with `--reporter=verbose` to see the metrics annotation.
- Coverage thresholds: lines 99%, functions 100%.

## Exports

```typescript
export {
    FieldEngine,
    HintLevelEnum,
    HintRegionKindEnum,
    StepScriptStepKindEnum,
    buildStepScriptState,
    findHintStepScript,
    findRevealStepScript,
    findStepScript,
    getBoxNumber,
    getDeductionRegion,
    getHintRegion,
    getCellKey,
    techniqueResultToStepScript
};
export type {
    FieldSnapshotInterface,
    FieldMoveResultInterface,
    HintRegionInterface,
    StepScriptInterface,
    StepScriptStateInterface /* ... */
};
```

`@suuudokuuu/field-core/react` exports `useFieldSnapshot`.
