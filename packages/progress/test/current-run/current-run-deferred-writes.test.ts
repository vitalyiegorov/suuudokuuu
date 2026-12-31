import { expect } from "bun:test";

import { describe, it } from "@effect/vitest";
import { TimelineEventKindEnum } from "@suuudokuuu/encoder";
import { DifficultyEnum, emptyScoredCells } from "@suuudokuuu/generator";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as Latch from "effect/Latch";
import * as Option from "effect/Option";

import { CompletedGameService } from "../../src/completed-game/service/completed-game.service.ts";
import { initialCurrentRun } from "../../src/current-run/constant/initial-current-run.constant.ts";
import { RunPhaseEnum } from "../../src/current-run/enum/run-phase.enum.ts";
import { CurrentRunService } from "../../src/current-run/service/current-run.service.ts";
import { ProgressTestLayer } from "../@generic/layer/progress-test.layer.ts";

const startedSudokuString =
  "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";
const firstPlacedString = `534${startedSudokuString.slice(3)}`;
const secondPlacedString = `5346${startedSudokuString.slice(4)}`;
const fieldState = { candidates: {}, cellMarks: {}, eliminatedCandidates: {} };
const firstMove = {
  ...fieldState,
  sudokuString: firstPlacedString,
  correctCell: { x: 2, y: 0, value: 4, group: 0 },
  scoredCells: emptyScoredCells,
};
const secondMove = {
  ...fieldState,
  sudokuString: secondPlacedString,
  correctCell: { x: 3, y: 0, value: 6, group: 1 },
  scoredCells: emptyScoredCells,
};
const newRun = {
  ...initialCurrentRun,
  sudokuString: startedSudokuString,
  difficulty: DifficultyEnum.Medium,
};

const startRun = Effect.flatMap(CurrentRunService, (service) => service.start(newRun));

const readRun = Effect.flatMap(CurrentRunService, (service) =>
  Effect.map(service.get, Option.getOrThrow),
);

const readCellEvents = Effect.map(readRun, ({ timelineEvents }) =>
  timelineEvents.filter((event) => event.kind === TimelineEventKindEnum.Cell),
);

const placeUnseen = <A>(writes: Effect.Effect<A, never, CurrentRunService>) =>
  Effect.flatMap(CurrentRunService, (service) =>
    Effect.forkChild(service.writeAfter(Effect.never, writes), { startImmediately: true }),
  );

const save = (move: typeof firstMove) =>
  Effect.flatMap(CurrentRunService, (service) => service.save(move));

describe("deferred current run writes", () => {
  it.effect("writes nothing until the move has been shown", () =>
    Effect.gen(function* () {
      yield* startRun;
      const service = yield* CurrentRunService;
      const shown = yield* Latch.make();
      const moveFiber = yield* Effect.forkChild(
        service.writeAfter(shown.await, service.save(firstMove)),
        { startImmediately: true },
      );

      expect((yield* readRun).sudokuString).toBe(startedSudokuString);

      yield* shown.open;
      yield* Fiber.join(moveFiber);

      expect((yield* readRun).sudokuString).toBe(firstPlacedString);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("writes waiting moves in order before a pause", () =>
    Effect.gen(function* () {
      yield* startRun;
      const service = yield* CurrentRunService;
      yield* placeUnseen(save(firstMove));
      yield* placeUnseen(save(secondMove));

      yield* service.pause();

      const run = yield* readRun;
      expect(run.phase).toBe(RunPhaseEnum.PAUSED);
      expect(run.sudokuString).toBe(secondPlacedString);
      expect((yield* readCellEvents).map((event) => event.cellIndex)).toStrictEqual([2, 3]);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("keeps the technique of a move undone before it was shown", () =>
    Effect.gen(function* () {
      yield* startRun;
      const service = yield* CurrentRunService;
      yield* placeUnseen(
        Effect.andThen(
          service.save(firstMove),
          service.classifyMove({
            cell: firstMove.correctCell,
            technique: SolutionTechniqueEnum.NakedSingle,
          }),
        ),
      );

      yield* service.undo({ ...fieldState, sudokuString: startedSudokuString });
      yield* service.redo({ ...fieldState, sudokuString: firstPlacedString });

      expect((yield* readCellEvents).map((event) => event.technique)).toStrictEqual([
        SolutionTechniqueEnum.NakedSingle,
      ]);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("records a game won right after its last move", () =>
    Effect.gen(function* () {
      yield* startRun;
      const service = yield* CurrentRunService;
      const moveFiber = yield* placeUnseen(save(firstMove));

      yield* service.finish(true, false);
      yield* Fiber.join(moveFiber);

      const completedGames = yield* Effect.flatMap(CompletedGameService, (games) => games.findAll);
      expect(completedGames).toHaveLength(1);
      expect((yield* readRun).sudokuString).toBe(firstPlacedString);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("writes a waiting move to its own run before another run starts", () =>
    Effect.gen(function* () {
      yield* startRun;
      const moveFiber = yield* placeUnseen(save(firstMove));

      yield* startRun;
      yield* Fiber.join(moveFiber);

      expect((yield* readRun).sudokuString).toBe(startedSudokuString);
      expect(yield* readCellEvents).toStrictEqual([]);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );
});
