# Encoder Package

Pure TypeScript package for compact binary encoding and decoding of Sudoku puzzle strings, solution steps, and shareable game-state payloads.

## Commands

```bash
bun run typecheck
bun run test
bun run test:coverage
```

## Structure

The package follows the layout in the root `AGENTS.md`.

```text
src/
├── @generic/       # grid constants, cell bit widths, enums, interfaces, cell index and value checks
├── binary-codec/   # v2 tuple reader (legacy) and v3 codec (current), their format constants and field codecs
├── game-state/     # root module: public serializer, version dispatch, legacy step parsing, clue encoding, shared puzzle links
├── puzzle-text/    # sudoku grid parsing from pasted text
└── index.ts        # the public API
```

Field codecs export `read` and `write` together from `<name>-codec.util.ts` (`encode` and `decode` for base64url). The timeline, aggregate trailer and handoff modules each call `createVarintCodec(smallBits, largeBits)` from `create-varint-codec.util.ts` once at module scope. Their timestamp, count and score codecs reuse the computed capacities for every value.

## Binary Format Rules

1. Treat the bit widths in `@generic/constant/bit-encoding.constant.ts`, `binary-codec/constant` and the private width constants of each codec in `binary-codec/util` as format contracts.
2. Treat the grid constants in `@generic/constant` as app and generator contracts.
3. Preserve backward compatibility for shared URLs unless the change includes an explicit migration story.
4. Emit new shareable game-state payloads with `GameStateSerializer.encodeState`, which always writes the `_`-prefixed v3 format.
5. Keep the read-only v2 tuple path (`GameStateSerializer.decode`, `decodeGameStateV2`) and the pre-binary LZ-string colon-segmented decode path working for old shared links.
6. Use `@thi.ng/bitstream` for bit packing and unpacking. Do not replace binary logic with ad hoc string slicing.
7. Validate cell indexes and values at decode boundaries with the existing utility functions.
8. Be deliberate about failure behavior: structural decode errors (bad version, unknown payload kind, unknown timeline event subcode, out-of-range positions, invalid base64url) throw. Trailers are the one exception — the aggregate trailer silently degrades to `{ pencilCount: null, screenshotCount: null }` and the metadata trailer to `{ rating: 0, isRatingCeiling: false, difficulty: null }` on missing, truncated, or version-mismatched trailer bits instead of throwing. Preserve that split unless callers and tests change together.

## Codec Versioning And Dispatch

`GameStateSerializer.decodeState` is the entry point for the current interface-based format:

- If the string starts with the `_` prefix, decode the body from base64url and read its first byte's top 4 bits (`CODEC_HEADER.versionBits`) as the version nibble.
- Version `3` (`GAME_STATE_V3_FORMAT.version`) dispatches to `GameStateBinaryCodecV3.decode`, which returns `DecodedGameStateInterface`.
- Any other version falls back to the legacy tuple decode path (`decode`), which itself checks the `_` prefix for the v2 codec (`GAME_STATE_V2_FORMAT.version`, `2`) or falls back further to `lz-string` decompression plus colon-length-prefixed segment parsing for pre-binary shared links. The result is adapted into `DecodedGameStateInterface` via `fromTuple`, with `score`, `candidates`, `anchorSeconds`, `pencilCount`, `screenshotCount`, and `difficulty` defaulted.
- `encodeState`/`decodeState` operate on `EncodableGameStateInterface`/`DecodedGameStateInterface`. `decode` reads v2 and pre-binary links into the legacy `[field, steps, maxMistakes, isChallenge, elapsedTime]` tuple.

## v3 Game-State Format

- Prefix: `_`. Alphabet: base64url characters from `binary-codec/util/base64url-codec.util.ts`.
- Header: 4-bit version (`3`), 2-bit `SharedPayloadKindEnum`, 1-bit has-tag-stream flag, 1-bit challenge-run flag, 8-bit max-mistakes.
- Field: 81-bit givens mask plus base-9 packed values, same scheme as v2 (`givens-codec.util.ts` and `packed-values-codec.util.ts`).
- `SharedPayloadKindEnum`: `Puzzle = 0` writes only the header, field, and metadata trailer — no timeline events, handoff extras, or aggregate trailer, and always decodes with `elapsedTime: 0` and a null aggregate trailer. `Handoff = 1` and `Challenge = 2` both write timeline events and, when both counts are known, the aggregate trailer; only `Handoff` additionally writes handoff extras between the two.
- Timeline events (`timeline-events-codec.util.ts`): 10-bit event count (`TIMELINE_EVENT_COUNT_LIMIT`, 1,023; `gameStateToString` in `progress` leaves out the oldest events of the most frequent kind of a longer run, never a placement, and keeps their time), then — only when the has-tag-stream flag is set — a 1-bit cell/tagged flag per event plus a 4-bit subcode (`kind - 1`) for tagged events. Cell events (`TimelineEventKindEnum.Cell`) reuse the adaptive empty-cell-position and base-9 packed-value scheme from step encoding. `Pencil` and `Mistake` events additionally carry an absolute 7-bit cell index and a 4-bit value (`value - 1`). All other kinds (`InputMode`, `AutoCandidates`, `Away`, `Return`, `Pause`, `Resume`, `Screenshot`, `Hint`) carry only a timestamp. Every event's timestamp is a delta encoded as a small/large varint (6-bit/16-bit); `elapsedTime` is derived on decode as the sum of those deltas, never stored directly.
- Handoff extras (`handoff-extras-codec.util.ts`, `Handoff` kind only): `score` as a 12-bit/24-bit varint, a 7-bit count of non-empty candidate cells followed by an absolute 7-bit cell index and a 9-bit per-value candidate bitmask for each, and — only when the run is a challenge run — a 32-bit `anchorSeconds`.

### Trailers

Trailers are appended in a fixed order after the payload body. Every trailer reader first checks that enough bits remain and then that its version tag matches, so an absent trailer and trailing zero padding both decode as the "unknown" default instead of throwing. Adding or extending a trailer therefore does not need a codec version bump.

1. Aggregate trailer (`aggregate-trailer-codec.util.ts`, `Handoff`/`Challenge` kinds, written only when both `pencilCount` and `screenshotCount` are non-null): 4-bit trailer version (`1`), then `pencilCount` and `screenshotCount` as 8-bit/16-bit varints. Missing, truncated, or version-mismatched trailer bits decode as `{ pencilCount: null, screenshotCount: null }`, so `null` stays distinguishable from a genuine `0` and older/foreign payloads still decode.
2. Metadata trailer (`metadata-trailer-codec.util.ts`, every payload kind, always written by the current encoder): 4-bit trailer version, then a version-specific body. Version `2` is the only version this codec writes: a 7-bit `rating` (rating × 10; `0` means unknown), a 1-bit `isRatingCeiling` flag, and a 3-bit difficulty code. Version `1` is the difficulty-only trailer shipped by app v2.4.0–v2.4.2 and is still read: a 3-bit difficulty code and nothing else, decoding with an unknown rating. Missing, truncated, or version-mismatched trailer bits decode as `{ rating: 0, isRatingCeiling: false, difficulty: null }` and rewind the stream instead of throwing.
3. Technique trailer (`technique-trailer-codec.util.ts`, written only when the caller supplies `techniques` and the payload holds at least one `Cell` event): 4-bit trailer version (`1`), then one 6-bit technique code per `Cell` event, in event order. Code `63` means "this move was never classified" and decodes as `null`, which keeps an unclassified move distinguishable from a genuine `Guess` (`0`). Codes `0..62` decode verbatim; `SolutionTechniqueEnum` currently tops out at `31`, so the width leaves room for future members. Missing, truncated, or version-mismatched trailer bits decode as `{ techniques: null }` and rewind the stream.
4. Hint trailer (`hint-trailer-codec.util.ts`, written only directly after a technique trailer and only when the caller supplies `hints` with at least one `true`): 4-bit trailer version (`1`), then one 1-bit flag per `Cell` event, in event order; `1` means the placement was applied by a hint. The reader runs only when the technique trailer decoded; missing, truncated, or version-mismatched trailer bits decode as `{ hints: null }` and rewind the stream. Older readers stop after the technique trailer and ignore the extra bits.

The technique trailer needs no length field: the `Cell` event count is already known from the decoded timeline, so `techniqueTrailerCodec.read` takes it as a parameter and demands exactly `4 + 6 × cellEventCount` bits before it reads anything. A payload without `Cell` events never carries the trailer, which also removes the only case where a stray version tag could match on padding alone.

Difficulty codes are the zero-based ordinal positions of `DifficultyEnum` in the `generator` package (`0 = Newbie` … `5 = Hell`, `6 = Infinity`), kept as plain numbers here because this package does not depend on `generator`. `METADATA_TRAILER_FORMAT.difficultyCodeMax` is `6` and the remaining 3-bit value `7` is the "no difficulty" sentinel written by version 2. `DifficultyEnum` is append-only, so codes `0..5` mean exactly what app v2.4.x wrote them to mean. Reserved codes above `difficultyCodeMax` decode as `difficulty: null`, which lets callers fall back to their own blank-count inference.

### Shared-Link Compatibility

Three generations of v3 links exist in the wild and all three must keep decoding:

| Link generation      | Bits after the aggregate trailer                                                                   | Decode result                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Pre-v2.4.0           | none (zero padding only)                                                                           | `rating: 0`, `isRatingCeiling: false`, `difficulty: null`             |
| v2.4.0–v2.4.2        | version-`1` difficulty trailer (7 bits)                                                            | difficulty from the 3-bit code, `rating: 0`, `isRatingCeiling: false` |
| Current              | version-`2` metadata trailer (15 bits)                                                             | rating, ceiling flag, and difficulty as written                       |
| Current + techniques | version-`2` metadata trailer plus a version-`1` technique trailer (`15 + 4 + 6 × cellEvents` bits) | the above plus one technique code per cell event                      |

`aggregateTrailerCodec.read` snapshots the stream position after its length guard and rewinds only when its version tag does not match, because it consumes its 4-bit version tag before rejecting a foreign tag. The rewind matters because the aggregate trailer's version tag (`1`) shares the same bit position and the same width as the metadata trailer's:

- A v2.4.x link whose producer had no pencil/screenshot counts puts a version-`1` difficulty trailer exactly where the aggregate trailer would start, and `1` collides with `AGGREGATE_TRAILER_FORMAT.versionV1`. It can never be misread as an aggregate trailer, because at that point at most `7 + 7 = 14` bits remain (7 trailer bits plus at most seven zero-padding bits) and `AGGREGATE_TRAILER_FORMAT.minBits` is `22`, so `aggregateTrailerCodec.read` bails on its length guard without consuming anything.
- A current link without an aggregate trailer leaves `15 + 0..7 = 15..22` bits, so the length guard can pass. The version tag then reads `2`, which does not match `AGGREGATE_TRAILER_FORMAT.versionV1`, and the rewind restores the four consumed bits before the metadata trailer is read.

Base64url decoding leaves at most seven trailing zero-padding bits and a zero version tag matches nothing, so padding alone can never be mistaken for a trailer. `game-state-serializer-frozen-payloads.test.ts` pins byte-for-byte payloads from each shipped generation; do not regenerate those strings.

The technique trailer is the fourth generation and sits after the metadata trailer, which is the only placement that leaves those frozen bytes untouched. Every shipped generation reaches that position with at most seven padding bits, while the smallest technique trailer needs `4 + 6 = 10`, so the length guard rejects all of them before the version tag is read; the frozen spec asserts `techniques: null` for all seven pinned payloads. An older app reading a new link stops after the metadata trailer and ignores the extra bits, so the stream costs old clients nothing but size.

## Legacy v2 Tuple Format (Read Only)

- Prefix: `_`. Header: 4-bit version (`2`), 1-bit challenge flag, 3 reserved bits, 8-bit max-mistakes.
- Field: 81-bit givens mask plus base-9 packed values.
- Challenge steps: adaptive cell indexes, base-9 packed values, and 8-bit timestamp deltas (`decodeGameStateV2`).
- Non-challenge shares omit steps; app callers should treat them as puzzle links.
- Pre-binary shares (no `_` prefix) decompress via `lz-string` into colon-length-prefixed segments (`field:steps:maxMistakes:isChallenge`) parsed by `GameStateSerializer`'s legacy segment parser.

## Testing

1. Round-trip v3 changes. Keep the frozen v2 links in `decode-game-state-v2.test.ts` and verify their complete decoded tuples through both readers.
2. Cover corrupt, truncated, empty, and boundary-value payloads.
3. Preserve the v2 fixtures for capped timestamps and elapsed time.
4. After encoder changes, run:

```bash
bun run test && bun run typecheck
```

Run the root validation sequence before finishing.
