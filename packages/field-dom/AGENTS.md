# Field DOM Package

Lightweight React DOM components that render a `@suuudokuuu/field-core` `FieldEngine`. This is the board the landing embeds and any future web surface uses. No Redux, no react-native, no styling system, no icon library: React plus plain CSS themed through custom properties.

## Commands

```bash
bun run test              # Unit tests
bun run test:coverage     # With coverage report
bun run typecheck         # TypeScript check
```

## Ownership Boundary

This package owns markup, cell state vocabulary, keyboard/pointer interaction, and CSS class/data-attribute contracts. It owns no prose, no state, and no timing.

- Engine state is read through `useFieldSnapshot(engine)` from `@suuudokuuu/field-core/react`. Never read `engine.Sudoku`: undo rebuilds it, so the reference is not stable.
- Mutations go through engine methods only (`selectCell`, `moveSelection`, `inputValue`, `eraseValue`, `clearCandidates`, `toggleInputMode`, `undo`, `redo`, `stepScriptNext`, `stepScriptBack`, `applyStepScript`).
- All user-visible text comes from the consumer through required `labels` props and a required `narrationRenderer`. The package ships no strings and no i18n dependency, so Lingui stays in the app and the landing keeps its own copy.
- Appearance is owned by CSS. Components only emit `data-*` state attributes; they never compute colors, sizes, or inline styles.

## Structure

```text
src/
├── board/                     # Imports no other module
│   ├── component/
│   │   ├── field-board              # role="grid" 9x9 board, keyboard + pointer input
│   │   ├── field-board-row          # role="row", cell labels and roving tab stops
│   │   ├── field-cell               # role="gridcell" button, value or candidates
│   │   ├── field-cell-candidates    # 3x3 candidate mini grid
│   │   ├── field-witness-overlay    # SVG chain and forcing-branch witness over the board
│   │   ├── field-chain-witness      # Masked chain links and candidates
│   │   ├── field-branch-witness     # Assumption, implications, and branch outcome
│   │   └── field-witness-candidate  # Candidate position in a chain or branch
│   ├── constant/, interface/, type/ # Blank cell value, cell view model, board labels
│   └── util/                        # Cell view model, key mapping, givens, witness points
├── step-player/               # Imports no other module
│   ├── component/field-step-player  # step controls, progress dots or count, aria-live narration
│   ├── interface/, type/            # Labels and the narration renderer
│   └── util/
├── game/                      # Root module: composes the other two, nothing imports it
│   ├── component/field-game         # composition shell over the board, number pad and step player
│   ├── component/field-number-pad   # digits with remaining counts, mode/undo/redo
│   ├── hook/use-field-mistake-cell  # the rejected digit that is still on show
│   ├── interface/, util/
│   └── style/field-dom.css          # Single stylesheet, exported as ./styles.css
└── index.ts
```

## Key Concepts

### Cell view model

`buildFieldCellView(cell, candidates, context)` — an internal helper, fed by `engine.getCellCandidates(cell)` — maps a snapshot cell into `FieldCellViewInterface`. It keeps the landing's static-board vocabulary — `candidates`, `eliminatedCandidates`, `placedValue`, `isPatternCell`, `isTargetCell` — so the prerendered technique tables and the live board describe cells the same way. Interactive state adds `isSelected`, `isHighlighted`, `isSameValue`, `isWrong`, `isConflicting` (a peer already holding the rejected digit), `isGiven`.

`FieldCell` renders every flag as a `data-*` attribute (`data-selected`, `data-highlighted`, `data-same-value`, `data-wrong`, `data-conflicting`, `data-given`, `data-pattern`, `data-target`, plus `data-placed` on the value span). CSS owns what each state looks like.

### Givens

The snapshot carries no given/user distinction, so the consumer supplies `givenCellKeys`. Build it once from the starting puzzle string with `getGivenCellKeys(sudokuString)`. Without it no cell is marked given.

### Step scripts

`@suuudokuuu/field-core`'s `buildStepScriptState(stepScript, stepIndex)` folds steps `0..stepIndex` into pattern cells, revealed candidates, struck candidates, and placed values; `FieldBoard` passes the result as `context.stepState`. `FieldStepPlayer` keeps an empty live narration region mounted when `snapshot.stepScript` is `null`; controls and progress appear only while a script is running. Narration is structured, never prose: `narrationRenderer(step)` receives the whole step (kind plus `{ technique, cells, values }`) and returns the consumer's localized node.

A consumer can pass a page-specific `stepState` to `FieldBoard` to reveal a witness progressively using the state's `revealedImplicationCount`. The board renders the full witness when it derives its own state. Eliminated candidates render as struck digits even when the cell has no player notes. Revealed candidates carry `data-revealed` so hint styles can distinguish them from the player's other notes.

### Witness overlay

On a `SHOW_CHAIN` or `SHOW_BRANCH` slide `buildStepScriptState` returns the slide as `explanation`, and `FieldBoard` draws `FieldWitnessOverlay`, an `aria-hidden` SVG laid over the board on a 27 by 27 candidate grid (`getWitnessPoint`). A chain slide draws the revealed candidates and one `line[data-link]` per revealed link (`STRONG` solid, `WEAK` dashed). The mask keeps lines clear of filled cells. A branch slide draws the assumption (inside `g[data-assumption]`) and revealed implications. The outcome cells and candidates (`[data-outcome]`) appear with the final implication. Candidates carry `data-candidate="y-x-value"`. With more than nine slides `FieldStepPlayer` shows the step count instead of dots.

### Keyboard model

`FieldBoard` uses a roving tabindex. Only the selected cell (or `0-0` when nothing is selected) is tabbable; the board moves DOM focus after keyboard-driven selection changes and never steals focus on mount or pointer selection. Keyboard focus (`:focus-visible`) on an unselected cell selects it, so a digit typed right after Tab lands in that cell.

| Key        | Action                                                           |
| ---------- | ---------------------------------------------------------------- |
| Arrow keys | `engine.moveSelection`                                           |
| `1`–`9`    | `engine.inputValue` (value or note, depending on the input mode) |
| `n` / `N`  | `engine.toggleInputMode`                                         |

A consumer can pass `onDigit` to share digit input between the board and its keypad. A note can be removed by pressing its digit again. The consumer owns bindings for keys such as `Backspace` and `Delete`, with `FieldEngine.eraseValue` and `FieldEngine.clearCandidates` for erasing entries and notes.

## Rules

- Dependencies stay at `react` (peer), `@suuudokuuu/field-core`, and `@rnw-community/shared`. Bundle discipline is a feature; do not add a styling, icon, or utility library.
- Never import `react-dom`, `react-native`, or any framework router. JSX and React hooks only.
- Every component file starts with `'use client'` so a Next.js App Router consumer can import them from a server component. The entry must not carry the directive: the pure utilities it re-exports have to stay callable during prerender.
- Every interactive element is a real `<button>` and gets its accessible name from the `labels` prop. `labels.cell(cell, view)` also receives the cell view model, so a consumer can name notes and mistakes.
- CSS lives in one stylesheet, wrapped in `@layer field-dom` so unlayered consumer rules win. Theme only through `--field-*` custom properties and always ship a default.
- Strong lines are borders of `--field-border-strong-width` on the board and the inner block edges; keep their colour opaque, so a tinted cell cannot change it. Cell lines are inset shadows, so they stop at the strong lines: two border colours on one cell meet in a diagonal cut.
- Respect `prefers-reduced-motion`: transitions are disabled under the reduce media query.

## Testing

- `bun test` files in `test/**/*.test.ts` cover the pure view-model and input-mapping utilities. Coverage thresholds: lines 99%, functions 100%.
- Component rendering is not unit tested; there is no jsdom setup in this monorepo. Rendering is covered by the landing E2E specs.

## Exports

```typescript
export { FieldBoard, FieldGame, FieldStepPlayer };
export { getGivenCellKeys };
export type { FieldCellViewInterface, FieldGameLabelsInterface };
```

`@suuudokuuu/field-dom/styles.css` exports the stylesheet.
