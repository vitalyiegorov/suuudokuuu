# Techniques Package

Sudoku solving-technique detection engine. Given a board state, identifies which named technique (Full House, Naked Single, X-Wing, XY-Chain, ...) justifies a placement, or classifies it as a guess. Used by the app to label moves during replay.

## Commands

```bash
bun run build              # Build ESM + CommonJS
bun run build:esm         # TypeScript -> ESM /dist/esm
bun run build:cjs         # TypeScript -> CommonJS /dist/cjs
bun run test              # Unit tests
bun run test:coverage     # With coverage report
bun run ts                # TypeScript check
```

## Structure

```
src/
├── @generic/
│   ├── classes/
│   │   ├── technique-manager/          # Public API: findNextStep, identifyMove, solveLogically, solveWithBareSingles
│   │   ├── singles-runner/             # Plays runs of singles on candidate masks for solveWithBareSingles
│   │   ├── candidate-context/          # Index-addressed candidate snapshot + unit/peer navigation
│   │   ├── board-geometry/             # Per-layout cached cell indexes, units, and peer lists
│   │   ├── unit-value-index/           # Per-context candidate masks and (unit, value) position masks
│   │   ├── hypothesis-propagator/      # Indexed board + memoised hypothesis propagation
│   │   ├── hypothesis-path-tracer/     # Trims one propagation to the placements an outcome needs
│   │   ├── abstract-sized-technique.ts # Descriptor-backed family metadata only
│   │   └── abstract-fish-technique.ts  # Shared fish scanning only
│   ├── constants/
│   │   ├── chain-scan.constant.ts
│   │   └── forcing-chain-scan.constant.ts
│   ├── enums/
│   │   └── solution-technique.enum.ts  # Techniques ordered by difficulty (Guess = 0)
│   ├── interfaces/                     # TechniqueResult, CandidateElimination, ...
│   ├── types/                          # CandidateMapType, LineType, FinnedFish*, ...
│   └── utils/                          # Pure result, cell, peer, and registry helpers
│       └── context-scan-state.util.ts  # Per-context shared propagator + search-cap register
├── *-technique/                       # One feature folder per solving technique
│   ├── classes/                        # Strategy and focused colocated tests
│   ├── constants/                      # Feature-owned constants when needed
│   ├── interfaces/                     # Feature-owned object contracts when needed
│   ├── types/                          # Feature-owned type aliases when needed
│   └── utils/                          # Reusable feature-owned pure helpers when needed
```

## Key Concepts

### TechniqueManager

```typescript
constructor(sudoku: Sudoku)
findNextStep(): TechniqueResultInterface | null     // Simplest available logical step, else guess
identifyMove(cell: CellInterface, techniqueOrder?: readonly SolutionTechniqueEnum[]): MoveClassificationInterface
solveLogically(techniqueOrder?: readonly SolutionTechniqueEnum[]): LogicalSolveResultInterface  // Full logical solve driver
```

Logical strategies run in `SolutionTechniqueEnum` difficulty order from `createTechniqueStrategies`. The manager exits at the first strategy that finds a result, and fallback `GuessTechnique` runs only when no supported logical technique matches. Techniques that only differ by size/name use descriptor-backed family strategies instead of empty subclasses.

`identifyMove` classifies in three ordered passes, each walking the registry in difficulty order:

1. Direct — the strategy places the played value in the played cell, or its eliminations leave that value as the only candidate there.
2. Enabling — the strategy's eliminations, applied to a transient context via `CandidateContext.withEliminations`, turn the played value into a naked or hidden single at the played cell (`isForcedPlacement`). The pass is skipped when the placement is already forced without those eliminations, so a technique is never credited for a deduction it did not cause.
3. Composed — only reached when direct and enabling both fail. It threads the same accepted-step loop `solveLogically` uses, starting from the same fresh `CandidateContext` the other two passes already built: `findProgressingStep` finds the next accepted step over the caller's `orderedStrategies`, `applyTechniqueStep` folds it into the threaded context, and the loop repeats, bounded by the same step limit as the driver. It stops the moment the played value is placed by name or `isForcedPlacement` reports the played cell forced, and reports the hardest technique seen along the way, ranked by that technique's position in `orderedStrategies` rather than by `SolutionTechniqueEnum` ordinal, so the label still respects a caller-supplied `techniqueOrder`. A step ladder that runs dry (`findProgressingStep` returns null) or reaches a contradiction falls through to `Guess`, exactly like a `stuck` or `contradiction` `solveLogically` outcome would. The pass also declines up front, like the enabling pass, when the played cell is already forced before any step runs — crediting the first strategy that happens to fire in that case would attribute a deduction no step actually caused.

A direct justification is one deduction step and always outranks an enabling one, which is two, which in turn always outranks a composed one, which is whatever chain length the ladder actually needed. Only moves that would otherwise fall through to `Guess` reach the enabling pass, and only moves that survive both direct and enabling reach the composed pass — most placements that used to report `Guess` because their justification needed two or more composed elimination steps are labelled with the hardest technique in that chain instead.

`identifyMove` takes the same optional `techniqueOrder` as `solveLogically`, which is the interactive escape hatch: a caller that must answer within a frame passes a cheaper ladder instead of the registry.

### interactiveTechniqueOrder

`interactiveTechniqueOrder` is the registry order truncated before `AIC`, so it runs everything through `SimpleColoring` and drops `AIC`, `UniqueRectangle`, `BivalueUniversalGrave`, the three forcing chains, and the `EmptyRectangle`, `ALSXZ` and `SueDeCoq` members appended after them. It is a strict prefix, never a hole: skipping a cheap technique while keeping a later one would let a move be credited to a technique the full ladder would never have reached. A prefix can only ever weaken a classification, but not always to `Guess`: dropping the technique that justified a move directly lets it fall into the enabling pass, where a cheaper technique can still explain it in two steps, so a direct `AIC` can resurface as an enabling `HiddenPair`.

The cut sits at `AIC` because `identifyMove` narrows every scan by search intent, which makes the forcing chains far cheaper here than they are in a broad `solveLogically` scan, while `AICTechnique` searches depth-first and spends `AIC_MAX_LINK_VISITS` per start node on every fall-through move. Measured over 708 moves of twelve replayed Infinity games, the full ladder cost 11689 ms against 3781 ms for the interactive prefix, the worst single move fell from 780 ms to 42 ms, and 51 moves (7.2 %) downgraded to `Guess` — 31 that only a Nishio forcing chain explained and 20 that only an AIC explained. Cutting earlier, after the wing band, saved little more: the fish and wing strategies cost about 25 ms per move together.

Consumers that rate or solve keep using the full registry, and so does every bulk replay that is not on a tap budget; only classification that must answer inside a frame passes this order.

### solveLogically

`findNextStep` rebuilds the candidate snapshot from the Sudoku on every call, so it cannot advance past an elimination-only step. `solveLogically` is the multi-step driver: it threads a single `CandidateContext` across iterations, applies each accepted step to that context (`withEliminations`, then `withPlacement` for placements), and never mutates the `Sudoku`.

A step is accepted only when it still changes the threaded context: a placement needs candidates left in its cell, and an elimination needs at least one of its values to still be a candidate. That keeps every iteration monotonic, so the driver cannot repeat a step and always terminates.

`solveWithBareSingles` returns the same steps in the same order for callers that only read the technique, cell and value of a step, such as `ratePuzzle` and `matchPuzzleBand`. `SinglesRunner` plays every run of singles on one set of masks instead of building a context per placement, so a single's `reasonCells` holds only the solved cell and it has no `blockingCells`. The runner's `canPlay` decides which leading strategies it takes over; `solve-with-bare-singles.test.ts` compares the two drivers step by step. The driver builds a `CandidateContext` only when a harder technique has to look at the board. A hint or a solve path shown to a player needs `solveLogically`.

`LogicalSolveResultInterface` carries the ordered `steps`, one `outcome`, and `wasSearchCapped`:

- `solved` — no unfilled cells remain.
- `stuck` — no registered technique produces a progressing step; this is the single "beyond the ladder" signal that a guess would be needed.
- `contradiction` — an unfilled cell has no candidates left.

`wasSearchCapped` is `true` when any scan run during the solve returned truncated results because it exhausted a search cap. It is deliberately "any scan on the path", not "the last scan": a truncated scan earlier in the solve changes which position the driver ends in, so the whole path is suspect once one scan was cut short. A `stuck` outcome with `wasSearchCapped` is therefore "we ran out of budget", not "we ran out of ladder", and `@suuudokuuu/rating` separates the two in its ceiling reporting.

Detectors report a cap through `markContextSearchCapped(context)`; the driver reads the flag back per iteration with `wasContextSearchCapped(context)`. The register lives in `context-scan-state.util.ts` as a module-level `WeakSet` keyed by the `CandidateContext`, so reporting a cap costs nothing in the strategy contract and cannot leak between boards: contexts are immutable snapshots, and a snapshot that goes out of scope takes its flag with it.

Guess steps are never emitted; `steps` holds logical deductions only.

`techniqueOrder` overrides the registry order with plain enum values, which keeps strategy classes unexported. The array defines both order and membership: only the listed techniques run, in the listed order, and entries without a registered strategy are ignored. Omitting the parameter uses the registry order. Consumers that rank by an external difficulty scale pass their own cheapest-first order instead of relying on enum ordinals.

### findPlacementChain

`findPlacementChain(sudoku, strategies?, previousEliminations?, includeFirstStepOnExhaustion?)` returns the elimination steps that lead to the next digit, ending in that placement. It threads the same accepted-step loop as `solveLogically` from `CandidateContext.fromSudoku` and stops at the first placement. `previousEliminations` comes from the field snapshot's eliminated candidates: committed hint deductions plus, in auto-candidate mode, every candidate the player removed. `findHintStepScript` in field-core drops any elimination of a cell's solution value before calling it, so a wrong manual note can never steer the hint to a wrong digit. The forward search is greedy and does not know which eliminations the placement will need, so its raw step cap is large: `PLACEMENT_CHAIN_MAX_STEPS` (30). Irrelevant steps found on the way are removed afterwards by pruning, so a long raw search still yields a short hint. The shipped cap of 4 counted every greedy step, so five irrelevant pointing pairs could exhaust it while a three-step Pointing Pair, Naked Quad, Hidden Single chain existed.

#### Simplest step first

A hint teaches the simplest step on the board, not the cheapest route to a digit. Registry order is not difficulty order: Naked Single (2.3) runs before Hidden Single (1.5), Naked Quad (5.0) before Hidden Pair (3.4) and X-Wing (3.2), Jellyfish (5.2) before Finned X-Wing (3.4), and X-Chain, XY-Chain and `AIC` before Simple Coloring (4.6), Unique Rectangle (4.5) and BUG (5.6). `findPlacementChain` therefore stable-sorts the strategies it is given by difficulty before anything runs, so the greedy walk, the short-route fallback, and pruning all scan cheapest first, and its first progressing step is the cheapest available step. A route to a digit is accepted only when every step in it is within `PLACEMENT_CHAIN_DIFFICULTY_TOLERANCE` (1.0) of that step's difficulty. Techniques also join the band by family: chains (X-Chain, XY-Chain, `AIC`) join only when the cheapest step is a chain or a forcing chain, and forcing chains (Nishio, cell and region) only when the cheapest step is itself a forcing chain. Otherwise a Nishio (7.5) step followed by a single would outrank the `AIC` (7.2) or X-Chain (6.6) elimination that is the simpler lesson, and an ALS-XZ (6.2) or Sue de Coq (5.8) hint would spend its budget on `AIC` scans looking for a route through a harder kind of reasoning. The search simply runs on the strategies inside that band: the greedy walk, the short-route fallback, and pruning all see only them. Pruning may drop the cheapest step when the placement does not need it, but it re-derives only with strategies inside the band, so it can never put a harder technique into the hint. When no route exists inside the band, the hint is the cheapest step alone, an elimination-only hint, through the same `includeFirstStepOnExhaustion` contract, and the default still returns an empty chain. The player applies that elimination, the caller passes it back as `previousEliminations`, and the next hint starts from the next simplest step. On the reported board `001004800302000045540003090800040300000905410400006002030008600050370000100460000` the first hint is therefore Pointing R7C8≠5 (2.6) instead of a Nishio R5C5≠8 route to R5C9=8; once it is applied, ALS-XZ (6.2) is the cheapest step and the hint is the ALS-XZ elimination R9C7≠2 alone, not a Nishio route to R5C9=8; once that is applied too, Nishio is the cheapest step and the hint is its route to R5C9=8.

Difficulty is the Sudoku Explainer base value per technique in `PLACEMENT_CHAIN_DIFFICULTIES`. It mirrors `seTechniqueRatings` in `@suuudokuuu/rating`, which depends on this package and cannot be imported here; keep the two tables equal when either changes. Chain-length pricing is left out on purpose: the band is about which technique a player is taught, not how long its chain is.

Among forcing-chain results the search prefers the shortest trimmed argument: every budgeted scan sorts its results by the total length of their trimmed branches (assumption plus implications), stably, so non-forcing results keep their order. That reads the lazy trimmed implications of every forcing result a hint scan returns, which only happens on this interactive path.

Measured over all 64 sampled Hell corpus boards played to the end one hint at a time (each placement applied, each elimination-only hint fed back as `previousEliminations`): the previous search made 3,930 hint calls with 155 elimination-only hints, p95 67 ms, p99 117 ms and max 314 ms per call in Node, and its forcing branches showed a median of 15 implications (p90 30, max 46). The banded search makes 4,525 calls with 750 elimination-only hints, the extra calls being the simple steps it now teaches one at a time; p95 38 ms, p99 105 ms and max 304 ms; and branch median 8 (p90 17, max 26). Over 22 of those boards the shown hint is within 1.0 of the cheapest available step on 99.4 % of calls, against 92.3 % before. The remaining 0.6 % came from registry order: Naked Quad taught over an available Hidden Pair, and Nishio or `AIC` taught over an available Unique Rectangle. Searching in difficulty order removes them: over every twentieth Hell corpus board played to the end (3,298 hint calls) no shown step is more than 1.0 above the cheapest available step, against 31 of 3,292 calls in registry order, with p95 27 ms, p99 78 ms and max 384 ms per call in Node against 34, 92 and 419 ms.

The `AIC` scan cost stays 100. The band already stops `AIC` from eating the budget on boards with cheap steps, because it only joins the search when the cheapest step is itself a chain or a forcing chain, and lowering its cost trades a few more routes for a slower tail: at 50 the corpus run has 42 instead of 63 elimination-only hints led by `AIC` or a Nishio chain, but p99 rises to 172 ms and max to 524 ms; at 25 p99 is 209 ms and max 628 ms.

One deterministic work budget bounds both the forward search and pruning instead of wall-clock time. Every strategy scan, forward or re-derivation, is charged its `PLACEMENT_CHAIN_SCAN_COSTS` weight (default `PLACEMENT_CHAIN_DEFAULT_SCAN_COST`), and once `PLACEMENT_CHAIN_WORK_BUDGET` is spent every further scan returns no result. The weights follow measured scan cost: a broad `AIC` scan averages a few milliseconds but reaches 50 to 100 ms on near-empty boards, so it costs 100 and a hint may run about five of them; forcing chains cost 4; ALS-XZ, whose scan averages about 2 ms, costs 8 and Sue de Coq, under 1 ms, costs 2; every other technique costs 1. An ALS-XZ at 6.2 used to open a band reaching `AIC` (7.2), so on boards where a run of ALS-XZ eliminations leads to no digit each hint spent both budgets on `AIC` scans before falling back to the elimination alone; keeping chains behind a chain step removes that. On 20 boards per tier (the landing rating sample for Medium to Nightmare, every 40th Hell corpus board, every fifth Infinity board) played to the end with every hint applied, the median of three Node runs against the search before these detectors is: Medium and Hard unchanged (p99 under 4 ms); Nightmare p95 6 to 10 ms and p99 132 to 51 ms; Hell p95 36 to 43 ms and p99 99 to 77 ms; Infinity p95 42 to 61 ms and p99 69 to 79 ms. The remaining cost on forcing-chain hints is the ALS-XZ and Sue de Coq scans themselves, which every hint whose cheapest step is at least 5.8 runs in each context it walks. Hints led by a forcing chain drop from 76 to 65 on that Hell sample. When the budget or step cap runs out before a placement, the greedy path is abandoned and a goal-directed search runs with its own `PLACEMENT_CHAIN_WORK_BUDGET`, shared by every pass. It walks the contexts the greedy path recorded, the start context first, and in each one scans the strategies cheapest first for a route of at most two steps that ends in a digit, either a direct placement or an elimination after which a single appears. The single check after an elimination is not charged to the budget, because a singles scan is a linear pass over the board and charging it let one pass spend most of the budget. The first route found is appended to the greedy steps that led to its context and the whole chain is pruned, so a greedy step stays only if the route needs it. Cheapest-first greedy search spends its budget on whatever elimination is cheapest, so on boards whose first digit needs a forcing chain it used to burn the whole budget on pointing pairs that lead nowhere and then show the first of them. A start-context-only pass cut elimination-only hints over every twentieth Hell corpus board played to the end from 668 to 79; walking the greedy contexts cuts them to 44 (2,953 to 2,918 hint calls), with p95 46 ms, p99 92 ms and max 389 ms per call in Node. Those measurements predate the difficulty band above, which now keeps such a board on its Pointing Pair instead of a Nishio route. Only when no recorded context yields a route does exhaustion return an empty chain by default; the hint caller opts into `includeFirstStepOnExhaustion` to show the first valid elimination when one exists, while a dry ladder still falls back to a solution reveal. When the budget runs out while pruning, the steps not yet examined stay in the chain unpruned; that prefix is still sound, because the kept suffix was replayed from the context those original steps produce. Earlier one-hint-per-placement measurements over the Hell and Infinity corpora (63,072 hints) put a single hint at about 10 ms p95, 26 ms p99, and 230 ms maximum in Node, with 2,238 bare reveals (4,419 with the shipped cap of 4).

Within one call every untargeted strategy scan is memoized per candidate context, so the goal-directed pass reuses the greedy pass's scans of the contexts it walks instead of repeating them, `AIC` included. A memo hit is still charged to the work budget exactly like a fresh scan, so the memo saves CPU only and a hint search returns identical results with or without it. Keeping forcing chains out of an `AIC` band sends more hints to budget exhaustion, which without it raised Infinity p99 from 82 to 125 ms in Node; with it, over 30 replayed boards per tier, p99 is 39 ms on Nightmare, 41 ms on Hell and 75 ms on Infinity against 35, 50 and 82 ms before the band change.

The chain is then pruned greedily, which removes steps the placement does not need but does not guarantee the shortest chain: for each elimination step, from the last to the first, it replays the kept suffix from the context that step was found in, minus that step. Each kept step must be re-derived there by its own strategy (a placement with the same cell and value, an elimination still progressing and still covering every elimination the original made that is still a candidate), and the re-derived results replace the originals, so every kept step is a sound deduction on the exact candidates the player is shown. A step whose removal breaks any replay is kept, a kept step left with no live elimination is dropped from the replay, and a re-derived result must have the same kind as the step it replaces. Single-value eliminations replay with an `'enabling'` search target on that value, which keeps the forcing-chain replays cheap; `AIC` ignores that intent.

Hidden subset results carry `patternCandidates`: the subset digits each pattern cell still holds, so a reveal never paints a subset digit into a cell that has already lost it. Naked subset results carry every candidate of their subset cells as `patternCandidates`, so a hint names the whole subset even when it eliminates only some of its digits. Both subset families also carry `unitCells`, the row, column or box the subset was found in, so a hint never names a line the subset only happens to share.

Hidden single results carry `blockingCells`: the fewest filled cells holding the placed digit that see every other blank cell of the unit, picked greedily by how many still-unblocked cells each one sees, ties in reading order. A blank cell that lost the digit to an elimination rather than to a filled peer stays unblocked. `reasonCells` stays the unit, so ratings and canonical ordering are unchanged; hints draw the blockers on their pattern page.

### TechniqueSearchTargetInterface

`find(context, target)` narrows a scan to one move. `target.intent` says which pass is asking:

- `'direct'` — the caller wants the played cell's other candidates eliminated, so strategies may restrict to those values and to eliminations landing on that cell.
- `'enabling'` — the caller wants the played value eliminated elsewhere, so strategies may restrict to `target.value` but must not restrict eliminations to the played cell.

`getSearchScope` resolves both narrowings at once: `eliminationValues` for either intent, and `directTarget` only when the intent is `'direct'`. A strategy that cannot narrow an enabling scan safely leaves `directTarget` unused and scans broadly, which stays correct and only costs time.

Ignoring `target` entirely also stays correct for both intents.

### SolutionTechniqueEnum

Enum values double as difficulty ranking (lower = simpler); `Guess = 0` is the fallback, never emitted by logical strategies. `SimpleColoring` and `AIC` are represented by their own feature folders and are part of the technique registry; keep their enum names and labels aligned with those modules.

New members are appended, never inserted: the app persists these ordinals on replay timeline events, so renumbering would relabel finished games. `UniqueRectangle` and `BivalueUniversalGrave` therefore sit after `AIC` even though their solving cost is lower, which also keeps the registry reaching for them only after every non-uniqueness technique has failed. `NishioForcingChain`, `CellForcingChain`, and `RegionForcingChain` are appended after them and are the most expensive entries in both the registry and the SE order. `EmptyRectangle`, `ALSXZ`, and `SueDeCoq` are appended after the forcing chains for the same reason, so registry-order consumers (`findNextStep`, `identifyMove` without a `techniqueOrder`, the landing tier reports) only reach them once every forcing chain has failed. The consumers that rank by difficulty — `@suuudokuuu/rating` and `findPlacementChain` — sort them by their SE values (4.5, 6.2, and 5.8) instead, which places them inside the wing and subset bands, ahead of every chain.

### Uniqueness techniques

`UniqueRectangle` and `BivalueUniversalGrave` are valid only because every puzzle the app serves has exactly one solution: generation verifies uniqueness on every clue removal, and both bundled corpora are uniqueness-verified. Both detectors reason "this candidate would create a second solution, so it cannot be true", which is unsound on a multi-solution grid.

- `UniqueRectangle` covers type 1 only: four unfilled corners over two rows, two columns, and exactly two boxes, three of them holding the same candidate pair, so the pair leaves the fourth corner.
- `BivalueUniversalGrave` covers BUG+1: every unfilled cell holds two candidates except one that holds three, so the candidate appearing three times in that cell's units is placed.

### Empty Rectangle, ALS-XZ and Sue de Coq

None of the three reasons hypothetically and none needs a search cap: each enumerates its whole pattern space per scan.

- `EmptyRectangleTechnique` works on one digit. A box whose candidates for the digit all lie on one row and one column of the box, with at least one candidate on each arm off their crossing cell, is an empty rectangle. A strong link on that digit in a line outside the box, with one end on the empty rectangle's row (for a column link) or column (for a row link), removes the digit from the cell where the other end's row or column meets the empty rectangle's column or row. The target must lie outside the box, which rules out links whose far end shares the box's rows or columns. Only line strong links are used; the box-to-box form is a grouped X-Chain and is left to the chain detectors.
- `ALSXZTechnique` is the singly-linked ALS-XZ rule. An almost locked set is N cells of one unit holding exactly N+1 candidates; a bivalue cell is the one-cell case. Two disjoint sets with a restricted common candidate X — every X of one sees every X of the other — let any other common candidate Z leave every cell that sees all Z positions of both sets. Every restricted common candidate is tried as X, so a doubly-linked pair still reports each singly-linked deduction; the extra doubly-linked eliminations are out of scope. `AlmostLockedSetScan` enumerates the sets per unit by a depth-first walk over position and value masks, deduplicated by cell set. Sets of one unit that hold a value in the same cells share one value group, so the cells that see those cells and the sets linked through them are computed once per group instead of once per set.
- `SueDeCoqTechnique` is the generalised Sue de Coq. A core of two or three cells from one box-line intersection holding at least two more candidates than cells is combined with a non-empty set of line cells outside the box and a non-empty set of box cells outside the line, each sharing a candidate with the core. When the line part and the box part share no candidate and the three parts together hold exactly as many candidates as cells, every candidate is placed exactly once inside them: the line part's candidates and the core candidates the box part lacks leave the rest of the line, and the box part's candidates and the core candidates the line part lacks leave the rest of the box. Box parts are bucketed by their slack (cells minus candidates outside the core), so each line part only meets the box parts that can complete the count.

`ALSXZ` and `SueDeCoq` results carry `patternCandidates` (the restricted and eliminated digits of the two sets, and every candidate of the locked cells) so a hint never paints a digit into a pattern cell that does not hold it.

### Chain search

`XChainTechnique` and `XYChainTechnique` search shortest-first. Each root runs a breadth-first scan over link states, so the first chain that reaches a state is the shortest chain to it:

- An X-Chain state is a cell plus the link type the chain must take next, which alternates strong, weak, strong. Endpoint eliminations are collected whenever a state is reached over a strong link with at least `X_CHAIN_MIN_CELLS` cells on the path.
- An XY-Chain state is a bi-value cell plus its outgoing link value. Endpoint eliminations are collected when that outgoing value is the elimination value and the path holds at least `XY_CHAIN_MIN_CELLS` cells.

A state is expanded once, and a neighbour already on the reconstructed path is rejected, so every emitted chain is a simple path: a chain that used a cell in both link states would be a contradiction argument, not a chain deduction. The `*_MAX_VISITS_PER_ROOT` caps still bound the scan, but a breadth-first scan visits at most two states per cell per root and never approaches them.

Results carry `chainLength`, the number of cells in the chain, which is always `reasonCells.length`. `@suuudokuuu/rating` prices chains from it. Nothing else in the ladder sets the field, and `getCanonicalTechniqueResults` already keeps the fewest-reason-cells result per deduction, so the surviving result for a deduction is the shortest chain found for it across every root.

### Chain payloads

`XChainTechnique`, `XYChainTechnique`, and `AICTechnique` results also carry `chain`: the ordered candidate path (`ChainCandidateInterface[]`, a cell plus a value) that proves the deduction. The first node has no `link`; every later node carries the `ChainLinkEnum` link that reaches it from the previous node, alternating `STRONG`, `WEAK`, `STRONG` and ending on `STRONG`. An X-Chain node is one cell on the chain digit. An XY-Chain contributes two nodes per bi-value cell, the incoming value and the outgoing value joined by the cell's strong link, so a path that crosses one cell with two digits stays two distinct candidates. AIC nodes are its candidate path as found. Consumers draw the links from this field; `reasonCells` and `chainLength` are unchanged.

### AIC scan budget

`AICTechnique` searches depth-first, not breadth-first, so `AIC_MAX_LINK_VISITS` is a cap that really binds. It is spent **per start node**: every start node opens its own scan with a fresh budget, exactly as `XChainTechnique` and `XYChainTechnique` reset `linkVisits` per root.

A single budget shared across the whole broad scan would be spent in start-node key order, which is coordinate order, so the scan would stop somewhere in the middle of the board and every deduction reachable only from a later start node would be invisible. That made the rating depend on cell labelling: a symmetry transform relabels the cells, moves the winning start node past the exhaustion point, and the same puzzle rates differently. Measured over 30 hell-corpus boards against four seeded transform images each, a shared budget diverged on 12 boards; a per-start-node budget diverged on none. Keep the budget per start node.

An exhausted start-node budget still marks the context with `markContextSearchCapped`.

One candidate-link graph is built per `CandidateContext` and shared across every `find()` call made against that context, including both passes `identifyMove` runs on the same context — direct and enabling. `getContextCandidateLinkGraph(context)` in `candidate-link-graph.util.ts` holds it in a module-level `WeakMap` keyed by the context, mirroring `getContextHypothesisPropagator`. Sharing it this way is sound only because the graph is immutable once built: `createGraph` derives `sortedStrongNeighborsByIndex`, `sortedWeakNeighborsByIndex`, and `weakNeighborNodesByIndex` a single time, and every piece of mutable state a scan needs — visited nodes, the link-visit budget, the path being reconstructed — lives on the per-scan state `find()` builds fresh each call, never on the cached graph. The three arrays are the same adjacency read two ways: the two `sorted*` arrays hold each node's neighbors in the default string sort of their keys, which is the traversal order, while `weakNeighborNodesByIndex` holds the weak neighbors of each node in the insertion order of the `Set` they were built from, which is the endpoint-elimination order. All three are materialised as node arrays addressed by node index, so no scan ever hashes a node key.

The ordering contract the scan depended on before the cache still holds exactly: traversal still walks the presorted neighbor arrays, sorted with the same comparator used before the graph was cached; start nodes are still ordered by `localeCompare` on their key; and eliminations still walk the first node's weak neighbors in the insertion order of the `Set` behind them, since a graph built once has one fixed insertion order to materialise.

The two node-indexed scratch arrays a scan writes — `onPathByNodeIndex`, which marks the current path, and `endpointMarksByNodeIndex`, which marks the last node's weak neighbors while an endpoint intersection is computed — are allocated once per `find()` and shared by every start node rather than allocated per start node. That is sound because both are left clean between start nodes: the depth-first walk pops and unmarks every node it pushed, `collectStartNodeResults` clears the start node's own mark after its scan returns, and the endpoint intersection clears its marks before returning. Neither array carries any state across start nodes, so the per-start-node budget and its exhaustion behaviour are untouched.

### Forcing chains

`NishioForcingChainTechnique`, `CellForcingChainTechnique`, and `RegionForcingChainTechnique` are the only strategies that reason hypothetically. All three share `HypothesisPropagator`, which is where the cost lives.

`HypothesisPropagator.fromContext(context)` snapshots the context once into an index-addressed board: a `Uint16Array` candidate bitmask per cell, peer index lists, and unit index lists. `propagate(cellIndex, value)` assumes that candidate, then runs naked singles and hidden singles to a fixpoint on a copy of the masks, looking for hidden singles only in units that changed. It reports `hasContradiction`, the cells it placed, and the candidates it eliminated relative to the snapshot. Propagation is memoised per `(cell, value)`, so a scan pays for each hypothesis once even though a cell hypothesis and three region hypotheses ask for the same one.

One propagator is built per `CandidateContext` and shared by all three detectors, so the memo survives across them instead of being thrown away three times per driver step. `getContextHypothesisPropagator(context)` in `context-scan-state.util.ts` holds it in a module-level `WeakMap` keyed by the context. A `WeakMap` is the right home rather than a shared-scan parameter threaded through `find`: the propagator is a pure function of the context, every strategy already receives that context, and keying on it keeps `TechniqueStrategyInterface` unchanged while letting the garbage collector drop the snapshot with the context. Nishio then pays for the propagations and the two multi-branch detectors read them back for free, which measures about 3x faster than rebuilding per detector.

Sharing the memo must not also share the budget, or the second and third detector would start already spent. Each `find` call therefore keeps its own `propagationKeys` set on the scan: `propagateForScan` records the `(cell, value)` key it asked for and `hasForcingChainScanBudget` measures `FORCING_CHAIN_MAX_HYPOTHESES_PER_SCAN` against that set. Counting distinct keys rather than calls is what keeps the truncation point identical to the unshared version, since a region scan can legitimately ask for the same hypothesis from three different units.

Propagation uses only naked and hidden singles, which is SE's non-dynamic chaining: it follows the direct consequences of an assumption and never assumes a second candidate on top of the first. Dynamic and nested variants are deliberately out of scope.

- A **Nishio forcing chain** assumes one candidate. A contradiction proves the candidate false, so the candidate is eliminated.
- A **cell forcing chain** assumes every candidate of one unfilled cell in turn.
- A **region forcing chain** assumes every position of one value inside one unit in turn.

Both multi-branch detectors keep what every branch agrees on: a cell that every branch places with the same value becomes a placement, and a candidate that every branch removes becomes an elimination. A root whose branches include a contradiction is skipped entirely — that branch is a Nishio deduction, which is cheaper and runs first.

`chainLength` is the number of cells the argument placed: the contradiction path for Nishio, and the union of the branch paths for the multi-branch forms. It stays equal to `reasonCells.length`, as it is for the shortest-path chains. `FORCING_CHAIN_MIN_CELLS` rejects arguments below that size, which keeps a degenerate no-propagation case split from being reported as a forcing chain, and `FORCING_CHAIN_MAX_HYPOTHESES_PER_SCAN` caps the propagations one scan may run. A capped-out scan returns what it already found, marks the context with `markContextSearchCapped`, and otherwise leaves the driver `stuck` — but a `stuck` that carries `wasSearchCapped` is a budget limit, not a ladder limit.

Every forcing-chain result also carries `branches` (`ForcingBranchInterface[]`), one per assumption, in the order the detector tried them. A branch holds the `assumption`, the `implications` (only the placements its outcome needs, in causal order), and the `outcome`. A Nishio branch ends in the contradiction the propagation hit (`EMPTY_CELL`, `NO_POSITION`, or `ASSIGNMENT_CONFLICT`), which `HypothesisPropagator` records on the memoised propagation; a cell or region branch ends in the result it shares with every other branch (`COMMON_PLACEMENT` or `COMMON_ELIMINATIONS`).

#### Trimmed branches

Propagation places every single it can reach, and most of those placements have nothing to do with the contradiction: on the reported board `001004800302000045540003090800040300000905410400006002030008600050370000100460000` the R5C5=8 Nishio propagation places 38 digits before R4C8 runs out of candidates. `HypothesisPropagator` therefore records why each digit was placed: its placement order per cell, and a reason per placement (the assumption, a naked single, or a hidden single in a given unit). A contradiction also records the candidate eliminations that make it hold: every snapshot candidate of an emptied cell, every snapshot position of a value with no position left in its unit, or, for an assignment conflict, the conflicting candidate plus the eliminations behind the single that tried to place it. Recording is a few integer writes per placement, so the hot propagation loop stays allocation-light.

`HypothesisPathTracer` turns that record into the implications a branch shows. It walks back from the outcome: the cause of an eliminated candidate is the earliest placement that removed it (a peer placing that value, or the cell's own placement), and the causes of a placement are the causes of the eliminations its single needed (the cell's other snapshot candidates for a naked single, the unit's other snapshot positions of the value for a hidden single), each bounded to placements made before it. The ancestors it reaches are already a valid proof, but a placement can have several justifications, so the walk alone keeps redundant links. It is then minimised greedily from the last link to the first: a link is dropped when the remaining path still replays, every implication still a naked or hidden single on the placements before it and the outcome still holding. Dropping from the end is enough for minimality, because removing an earlier link can only take eliminations away from the links after it. On the reported board R5C5=8 falls from 37 implications to 19, and every one of them is needed: removing any implication breaks the contradiction. The assumption always stays first, and a common placement keeps its own cell.

The outcome a minimised path must still prove is the recorded one. For an assignment conflict that is the single that tried to place the conflicting value, so a path is not shortened through a different unit that happens to run out of the value as well; 12 of 2,815 contradictions over 20 Hell corpus boards keep one link that a different contradiction could have done without.

Trimming is display-only and lazy. `implications` is a memoised getter that traces on first read, so a scan that never shows a branch, which is every scan the driver and `@suuudokuuu/rating` run, pays nothing for it. `reasonCells` and `chainLength` deliberately stay the full propagation: making them the trimmed path is closer to SE's own chain measure, but it changed the rating of 61 of 64 sampled Hell corpus boards (mostly 0.1 to 0.3 lower, some of them towards the corpus floor), and eager tracing and minimisation slowed a full logical solve by about 35 %. Consumers that highlight a forcing chain should draw it from the branch assumptions and implications, not from `reasonCells`.

Results are canonicalised and then sorted by `chainLength`, so the driver applies the cheapest forcing argument available and `@suuudokuuu/rating` prices the position from the shortest argument that proves it.

### CandidateContext

Cached snapshot of candidates per blank cell (`fromSudoku`), with unit/peer navigation. Logical strategies work on this context, never on the Sudoku instance directly.

Snapshots are immutable: `withEliminations(eliminations)` and `withPlacement(cell, value)` both return a new context, the latter with the value written into its own field copy and the value pruned from the peer candidates. `withPlacements` is the batch form `SinglesRunner` uses once it has played a run of singles on its own masks. `getBlankCells` is candidate-driven, so a cell reduced to zero candidates silently leaves it; `hasContradiction()` reports that state explicitly and `isSolved()` reports a board with no unfilled cells.

Candidates are stored as one frozen array per `cellIndex` (`y * fieldSize + x`), not as a string-keyed map, so `getCandidates` is an array index. `withEliminations` and `withPlacement` copy only the candidate arrays they actually change and share every other array by reference into the child snapshot, which keeps a snapshot cheap enough for the driver to thread one per accepted step. The public constructor still accepts a string-keyed `CandidateMapType` and normalises it, which is what technique specs build synthetic contexts from, and `CandidateContext.getCellKey` stays the shared cell-key format for the detectors that key their own scan state.

Every accessor that returns cells — `getCells`, `getRowCells`, `getColumnCells`, `getGroupCells`, `getUnits`, `getPeers` — returns the shared cached array typed `readonly`; copy it before sorting or changing it. `fromSudoku` copies the cells, so a step read after the board has moved on still describes the board it was found on. The value-bearing arrays behind them are derived lazily on first access and memoised per snapshot, so a snapshot that is created and discarded without being scanned never materialises them.

### BoardGeometry

Static board topology — flat cell indexes per row, column, and group, the ordered unit descriptors, and the peer index list per cell — depends only on `fieldSize`, `fieldGroupWidth`, and `fieldGroupHeight`, never on cell values. It is therefore computed once per board layout and shared by every `CandidateContext`, instead of being rebuilt per snapshot.

`BoardGeometry.forBoard(config, field)` resolves the cache in two steps: a `WeakMap` keyed by the config object identity, backed by a `Map` keyed by the layout dimensions. The second level is required because `Sudoku.Config` returns a fresh object on every access, so identity alone would miss on every `fromSudoku` call. Group membership is read from the field rather than recomputed, which is sound because every field is built by the generator's `createEmptyField` from those same three dimensions.

Unit order is part of the deduction contract: rows and columns interleaved by index, then groups in ascending group number. Peer order is row cells, then column cells, then group cells, each at its first occurrence. Changing either reorders the results a technique reports and therefore changes which deduction the driver applies.

### UnitValueIndex

One `UnitValueIndex` is built per `CandidateContext`, lazily, and shared by every strategy that asks for it. `getContextUnitValueIndex(context)` in `context-scan-state.util.ts` holds it in a module-level `WeakMap` keyed by the context, mirroring `getContextHypothesisPropagator` and the AIC candidate-link graph.

The index keeps one candidate mask per cell (`candidateMasks`) and one position mask per `(unit, value)` pair (`getPositionMask`), where bit N is the unit's Nth cell. Scans test and combine masks and turn a mask into cells only for a result. `getUnitValueEntry` builds the cell list of a pair on first use, in unit cell order, with the canonical cell objects the context's units already expose, so cell identity and every emitted result stay exactly what they were before the index existed.

Sharing it across strategies is sound because a context is an immutable snapshot: entries are built once and only read afterwards, and every piece of per-scan state lives on the calling strategy's own frame. Callers must not mutate the arrays an entry hands back; a strategy that emits index cells as `reasonCells` copies them first.

For line units the position inside the unit is also the fish cover index — a row unit is ordered by `x`, a column unit by `y` — so the fish scans read base cells, cover indexes, and the body/fin partition straight off the index instead of re-deriving them from `getCandidates` per base-unit combination.

Every strategy that scans units reads it, the singles and intersections included. Building the masks is one pass over the board. The layout it shares with every context of the same board shape, such as the unit positions per type, stays on its `geometry`.

Hermes, not Node, is the engine that matters here, and it punishes patterns V8 hides. In a hot loop read a typed array's length once and iterate by index: `index < typedArray.length` is about three times slower and `for...of` over a typed array about five times slower. Never create an object with a getter or a closure inside a loop: on Hermes it saw the loop variables of the last iteration. `HiddenSingleTechnique` and `NakedSingleTechnique` build their lazy results in a method for that reason. Check a change to this package on the Hermes engine the app ships as well as in Node.

`forEachCombination` in `get-combinations.util.ts` walks combinations through a single reused buffer, so a scan that only reads a combination allocates no array per combination. `getCombinations` is that same walk with a copy per combination and stays the right choice whenever the combinations outlive the walk, as they do for the value combinations `HiddenSubsetTechnique` reuses across all 27 units.

## Rules

- Technique detection must answer "which technique justifies value V in cell C", not "any technique anywhere"
- New logical strategies must keep registry order aligned with `SolutionTechniqueEnum`
- A scan cap must be spent per root, per start node, or per scan — never once across a whole coordinate-ordered sweep, which makes results depend on cell labelling
- A detector that truncates on a cap must say so with `markContextSearchCapped`, so a capped `stuck` stays distinguishable from an exhausted ladder
- New algorithms belong in their own `*-technique/classes/` folder; parameter-only variants belong in descriptor-backed family strategies
- Uniqueness-based strategies may only assume a single solution; state that assumption in this file when adding one
- Tests use realistic boards via `Sudoku.fromStrings(defaultSudokuConfig, ...)` + `CandidateContext.fromSudoku`; synthetic candidate maps only for patterns impractical to reach from a real board
- Every technique needs a positive assertion; add negative coverage where false positives are plausible

## Testing

- Tests live in `test/**/*.test.ts` (`bun test`); the spec file names below are historical
- Coverage thresholds: lines 99%, functions 100%
- `solve-logically.spec.ts` guards the driver: elimination-only progress, solved/stuck/contradiction outcomes, determinism from a fixed board string, `wasSearchCapped` in all three shapes (a region forcing chain scan truncated on a 17-clue board reports it, a singles-only stuck solve and a solved board do not), and a wall-clock budget of 5000 ms for a full logical solve of a 17-clue hell-corpus board (about 80 ms locally, so the budget only fails on real regressions)
- The chain specs guard shortest-first search: a fixture where a short and a long chain prove the same deduction asserts the short one is reported, the same fixture with the short chain broken asserts the long one is, and each detector holds a 2000 ms budget for a broad scan of a stuck 17-clue board (about 5 ms locally)
- The forcing chain specs guard hypothetical reasoning: each detector proves its own deduction shape on a board where it is the deciding technique, asserts `chainLength === reasonCells.length` and the minimum chain size, checks every deduction against that board's known solution, covers the direct and enabling search intents, and holds a 2000 ms budget for a broad scan of a 17-clue board where the hypothesis cap truncates the search (about 10 ms locally)
- `hypothesis-path-tracer.test.ts` guards trimmed branches with a replay property: every Nishio, cell, and region branch on its fixture boards replays as a chain of naked and hidden singles that proves its outcome, and removing any one implication breaks that proof; the reported board's R5C5=8 branch stays at most 24 implications
- `find-placement-chain.util.test.ts` guards the difficulty band: the reported, pointing-pair-detour, and AIC-detour boards teach their cheapest Pointing Pair alone, the reported board teaches ALS-XZ R9C7≠2 alone once that pointing pair is applied and reaches R5C9=8 through Nishio R5C5≠8 once both are applied, the column-quad chain uses the Hidden Pair rather than the Naked Quad that proves the same elimination, and the budget fixtures run on a chain-band registry (singles plus techniques from X-Chain up) where `AIC` and forcing chains still compete for the budget
- Driver fixtures are fixed 81-character board strings fed through `Sudoku.fromString`; never `Sudoku.create`, which uses unseeded randomness
- `identify-move-composition.spec.ts` guards the composed pass with mined fixtures: real player moves that need two or more composed elimination steps are labelled with the hardest technique in the chain instead of `Guess`, the interactive-order ladder either recomposes a cheaper label or honestly stays `Guess` for moves only a forcing chain or `AIC` proves, a full logical-solve replay of a solved board never classifies any of its placements as `Guess`, and a composed-pass classification on the slowest mined fixture holds a 5000 ms wall-clock budget
- `technique-catalog-known-solution.spec.ts` pairs every fixture board with its own solution and asserts that no registered strategy eliminates a solution value or places a wrong one, which is what keeps the uniqueness techniques honest

## Exports

```typescript
export {
    SolutionTechniqueEnum,
    TechniqueManager,
    interactiveTechniqueOrder,
    isSolutionTechnique,
    createTechniqueStrategies,
    CandidateContext,
    findPlacementChain,
    ChainLinkEnum,
    ForcingOutcomeKindEnum
};
export type {
    TechniqueResultInterface,
    ChainCandidateInterface,
    ForcingBranchInterface,
    ForcingOutcomeType,
    ForcingContradictionType,
    MoveClassificationInterface,
    TechniqueStrategyInterface,
    LogicalSolveResultInterface,
    LogicalSolveOutcomeType
};
```

`createTechniqueStrategies` is exported so a consumer can build a `TechniqueManager` over a narrowed registry, for example a single technique. `findNextStep` always returns the first strategy in the given order that fires, so a full registry can only ever surface the simplest available technique. Several techniques — `HiddenQuad` most obviously, because its in-unit complement is always a smaller naked subset — can therefore never be observed through the default registry, and a filtered registry is the only way to detect them on demand.

`CandidateContext` is exported so a consumer can list every deduction one technique makes on a board, `strategy.find(CandidateContext.fromSudoku(sudoku))`, where `findNextStep` returns only the first one.

## Build

Dual output: ESM (`dist/esm/`) + CommonJS (`dist/cjs/`). Dependencies: `@rnw-community/shared`, `@suuudokuuu/generator` (one-way, generator never imports techniques).
