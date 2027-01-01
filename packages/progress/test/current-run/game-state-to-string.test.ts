import { describe, expect, it } from "bun:test";

import {
  GameStateSerializer,
  SharedPayloadKindEnum,
  TimelineEventKindEnum,
} from "@suuudokuuu/encoder";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { initialCurrentRun } from "../../src/current-run/constant/initial-current-run.constant.ts";
import { gameStateToString } from "../../src/current-run/util/game-state-to-string.util.ts";

import type { CurrentRunType } from "../../src/current-run/type/current-run.type.ts";
import type { TimelineEventType } from "../../src/current-run/type/timeline-event.type.ts";

const solvedBoard =
  "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
const givensMask =
  "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";
const BlankCell = ".";

const buildCellEvents = (count: number): TimelineEventType[] => {
  const events: TimelineEventType[] = [];

  for (let cellIndex = 0; cellIndex < givensMask.length && events.length < count; cellIndex += 1) {
    if (givensMask.charAt(cellIndex) === BlankCell) {
      events.push({
        kind: TimelineEventKindEnum.Cell,
        cellIndex,
        value: parseInt(solvedBoard.charAt(cellIndex), 10),
        ts: 10,
      });
    }
  }

  return events;
};

const buildCurrentRunType = (
  timelineEvents: TimelineEventType[],
  overrides: Partial<CurrentRunType> = {},
): CurrentRunType => ({
  ...initialCurrentRun,
  sudokuString: solvedBoard,
  maxMistakes: 3,
  timelineEvents,
  ...overrides,
});

describe("gameStateToString", () => {
  const serializer = new GameStateSerializer();

  it("should return an empty string when the field cannot be encoded", () => {
    expect.assertions(1);

    expect(gameStateToString(initialCurrentRun)).toBe("");
  });

  it("should strip the played values from a puzzle share", () => {
    expect.assertions(2);

    const encoded = gameStateToString(
      buildCurrentRunType(buildCellEvents(5)),
      SharedPayloadKindEnum.Puzzle,
    );
    const decoded = serializer.decodeState(encoded);

    expect(decoded.kind).toBe(SharedPayloadKindEnum.Puzzle);
    expect(decoded.timelineEvents).toStrictEqual([]);
  });

  it("should carry cell events in a challenge share", () => {
    expect.assertions(2);

    const events = buildCellEvents(4);
    const decoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType(events), SharedPayloadKindEnum.Challenge),
    );

    expect(decoded.kind).toBe(SharedPayloadKindEnum.Challenge);
    expect(decoded.timelineEvents).toStrictEqual(events);
  });

  it("should carry away and return markers in a challenge share", () => {
    expect.assertions(1);

    const events: TimelineEventType[] = [
      ...buildCellEvents(1),
      { kind: TimelineEventKindEnum.Away, ts: 2 },
      { kind: TimelineEventKindEnum.Return, ts: 400 },
    ];
    const decoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType(events), SharedPayloadKindEnum.Challenge),
    );

    expect(decoded.timelineEvents).toStrictEqual(events);
  });

  it("should drop the local only event kinds from the payload while keeping their elapsed time", () => {
    expect.assertions(2);

    const [cellEvent = expect.unreachable()] = buildCellEvents(1);
    const events: TimelineEventType[] = [
      cellEvent,
      { kind: TimelineEventKindEnum.Pencil, cellIndex: 3, value: 7, ts: 1 },
      { kind: TimelineEventKindEnum.InputMode, ts: 1 },
      { kind: TimelineEventKindEnum.Pause, ts: 1 },
      { kind: TimelineEventKindEnum.Resume, ts: 1 },
    ];
    const decoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType(events), SharedPayloadKindEnum.Challenge),
    );

    expect(decoded.timelineEvents).toStrictEqual([{ ...cellEvent, ts: 14 }]);
    expect(decoded.elapsedTime).toBe(14);
  });

  it("should preserve the full elapsed time when pencil events sit between shared events", () => {
    expect.assertions(2);

    const [firstCellEvent = expect.unreachable(), secondCellEvent = expect.unreachable()] =
      buildCellEvents(2);
    const events: TimelineEventType[] = [
      { kind: TimelineEventKindEnum.Pencil, cellIndex: 3, value: 7, ts: 60 },
      firstCellEvent,
      { kind: TimelineEventKindEnum.Pencil, cellIndex: 5, value: 2, ts: 200 },
      secondCellEvent,
    ];
    const decoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType(events), SharedPayloadKindEnum.Challenge),
    );

    expect(decoded.elapsedTime).toBe(280);
    expect(decoded.timelineEvents).toStrictEqual([
      { ...firstCellEvent, ts: 70 },
      { ...secondCellEvent, ts: 210 },
    ]);
  });

  it("should leave out the oldest mistakes of a run that has too many events for a link", () => {
    expect.assertions(4);

    const mistakes = Array.from({ length: 1024 }, (): TimelineEventType => ({
      kind: TimelineEventKindEnum.Mistake,
      cellIndex: 2,
      value: 9,
      ts: 1,
    }));
    const run = buildCurrentRunType([
      { kind: TimelineEventKindEnum.Hint, ts: 1 },
      ...mistakes,
      ...buildCellEvents(3),
    ]);
    const { elapsedTime, timelineEvents } = serializer.decodeState(
      gameStateToString(run, SharedPayloadKindEnum.Handoff),
    );

    expect(timelineEvents).toHaveLength(1023);
    expect(timelineEvents[0]?.kind).toBe(TimelineEventKindEnum.Hint);
    expect(timelineEvents.slice(-3)).toStrictEqual(buildCellEvents(3));
    expect(elapsedTime).toBe(1055);
  });

  it("should keep the only mistake and the only exit of a run with too many hints", () => {
    expect.assertions(2);

    const rareEvents: TimelineEventType[] = [
      { kind: TimelineEventKindEnum.Mistake, cellIndex: 2, value: 9, ts: 1 },
      { kind: TimelineEventKindEnum.Away, ts: 1 },
      { kind: TimelineEventKindEnum.Return, ts: 1 },
    ];
    const hints = Array.from({ length: 1100 }, (): TimelineEventType => ({
      kind: TimelineEventKindEnum.Hint,
      ts: 1,
    }));
    const { timelineEvents } = serializer.decodeState(
      gameStateToString(
        buildCurrentRunType([...rareEvents, ...hints, ...buildCellEvents(3)]),
        SharedPayloadKindEnum.Handoff,
      ),
    );

    expect(timelineEvents).toHaveLength(1023);
    expect(timelineEvents.slice(0, 3)).toStrictEqual(rareEvents);
  });

  it("should keep the whole time of a run whose left out events took very long", () => {
    expect.assertions(1);

    const hints = Array.from({ length: 1123 }, (): TimelineEventType => ({
      kind: TimelineEventKindEnum.Hint,
      ts: 1000,
    }));

    expect(
      serializer.decodeState(
        gameStateToString(buildCurrentRunType(hints), SharedPayloadKindEnum.Handoff),
      ).elapsedTime,
    ).toBe(1_123_000);
  });

  it("should keep the time after the last shared event when that event has no room for it", () => {
    expect.assertions(1);

    const run = buildCurrentRunType([
      { kind: TimelineEventKindEnum.Hint, ts: 10 },
      { kind: TimelineEventKindEnum.Hint, ts: 65_000 },
      { kind: TimelineEventKindEnum.Screenshot, ts: 1000 },
    ]);

    expect(
      serializer.decodeState(gameStateToString(run, SharedPayloadKindEnum.Handoff)).elapsedTime,
    ).toBe(66_010);
  });

  it("should keep the auto candidates assist marker in the payload", () => {
    expect.assertions(1);

    const events: TimelineEventType[] = [{ kind: TimelineEventKindEnum.AutoCandidates, ts: 4 }];
    const decoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType(events), SharedPayloadKindEnum.Challenge),
    );

    expect(decoded.timelineEvents).toStrictEqual(events);
  });

  it("should keep a hint that placed no digit in the payload", () => {
    expect.assertions(1);

    const events: TimelineEventType[] = [{ kind: TimelineEventKindEnum.Hint, ts: 4 }];
    const decoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType(events), SharedPayloadKindEnum.Handoff),
    );

    expect(decoded.timelineEvents).toStrictEqual(events);
  });

  it("should not carry the locally derived technique into the payload", () => {
    expect.assertions(1);

    const events: TimelineEventType[] = [
      {
        kind: TimelineEventKindEnum.Cell,
        cellIndex: 2,
        value: 4,
        ts: 10,
        technique: SolutionTechniqueEnum.NakedSingle,
      },
    ];
    const decoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType(events), SharedPayloadKindEnum.Challenge),
    );

    expect(Object.keys(decoded.timelineEvents[0] ?? {})).toStrictEqual([
      "kind",
      "cellIndex",
      "value",
      "ts",
    ]);
  });

  it("should carry hint-applied placements with their technique and omit hints for manual-only runs", () => {
    expect.assertions(3);

    const events: TimelineEventType[] = [
      {
        kind: TimelineEventKindEnum.Cell,
        cellIndex: 2,
        value: 4,
        ts: 10,
        technique: SolutionTechniqueEnum.NakedSingle,
      },
      {
        kind: TimelineEventKindEnum.Cell,
        cellIndex: 3,
        value: 6,
        ts: 10,
        technique: SolutionTechniqueEnum.Guess,
        hinted: true,
      },
    ];
    const decoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType(events), SharedPayloadKindEnum.Handoff),
    );
    const manualDecoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType(events.slice(0, 1)), SharedPayloadKindEnum.Handoff),
    );

    expect(decoded.techniques).toStrictEqual([
      SolutionTechniqueEnum.NakedSingle,
      SolutionTechniqueEnum.Guess,
    ]);
    expect(decoded.hints).toStrictEqual([false, true]);
    expect(manualDecoded.hints).toBeNull();
  });

  it("should carry score and pencil marks in a handoff share", () => {
    expect.assertions(2);

    const state = buildCurrentRunType(buildCellEvents(2), {
      score: 4820,
      candidates: { "4-4": [2, 6] },
    });
    const decoded = serializer.decodeState(gameStateToString(state, SharedPayloadKindEnum.Handoff));

    expect(decoded.score).toBe(4820);
    expect(decoded.candidates).toStrictEqual({ 40: [2, 6] });
  });

  it("should carry the computed rating and ceiling flag into the payload", () => {
    expect.assertions(2);

    const state = buildCurrentRunType([], { rating: 3.4, isRatingCeiling: false });
    const decoded = serializer.decodeState(gameStateToString(state, SharedPayloadKindEnum.Puzzle));

    expect(decoded.rating).toBe(34);
    expect(decoded.isRatingCeiling).toBe(false);
  });

  it("should carry a ceiling rating into the payload", () => {
    expect.assertions(2);

    const state = buildCurrentRunType([], { rating: 5.4, isRatingCeiling: true });
    const decoded = serializer.decodeState(gameStateToString(state, SharedPayloadKindEnum.Puzzle));

    expect(decoded.rating).toBe(54);
    expect(decoded.isRatingCeiling).toBe(true);
  });

  it("should encode the unknown rating sentinel for a puzzle without a computed rating", () => {
    expect.assertions(2);

    const decoded = serializer.decodeState(
      gameStateToString(buildCurrentRunType([]), SharedPayloadKindEnum.Puzzle),
    );

    expect(decoded.rating).toBe(0);
    expect(decoded.isRatingCeiling).toBe(false);
  });

  it("should encode the Infinity difficulty as the highest difficulty code", () => {
    expect.assertions(1);

    const state = buildCurrentRunType([], { difficulty: DifficultyEnum.Infinity });
    const decoded = serializer.decodeState(gameStateToString(state, SharedPayloadKindEnum.Puzzle));

    expect(decoded.difficulty).toBe(Object.values(DifficultyEnum).length - 1);
  });
});
