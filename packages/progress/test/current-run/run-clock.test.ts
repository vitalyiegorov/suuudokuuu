import { expect } from "bun:test";

import { describe, it } from "@effect/vitest";
import { DifficultyEnum, emptyScoredCells } from "@suuudokuuu/generator";
import * as Deferred from "effect/Deferred";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as Option from "effect/Option";
import * as TestClock from "effect/testing/TestClock";

import { CompletedGameService } from "../../src/completed-game/service/completed-game.service.ts";
import { RunPhaseEnum } from "../../src/current-run/enum/run-phase.enum.ts";
import { CurrentRunService } from "../../src/current-run/service/current-run.service.ts";
import { SudokuScoring } from "../../src/scoring/class/sudoku-scoring.class.ts";
import { defaultScoringConfig } from "../../src/scoring/constant/default-scoring-config.constant.ts";
import { ProgressTestLayer } from "../@generic/layer/progress-test.layer.ts";

const sudokuString =
  "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";
const solvedString =
  "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
const placedCell = { x: 2, y: 0, value: 4, group: 0 };
const scoring = new SudokuScoring(defaultScoringConfig);
const millisecondsPerSecond = 1000;
const startMs = 1_000_000;
const firstTickMs = 400;
const delayedTickMs = 4900;
const pausedAtMs = 6300;
const closedMs = 600_000;
const placedAfterResumeMs = 2400;
const finishedAfterResumeMs = 5200;
const stoppedAtMs = 3500;
const tickAfterReturnMs = 1500;
const challengeAwayMs = 42_000;
const briefAwayMs = 500;
const linkDeliveryMs = 15;

const setTimeAfterStart = (milliseconds: number) => TestClock.setTime(startMs + milliseconds);

const getElapsedTime = Effect.flatMap(CurrentRunService, (currentRunService) =>
  Effect.map(currentRunService.reset, (run) => Option.getOrThrow(run).elapsedTime),
);

const getPhase = Effect.flatMap(CurrentRunService, (currentRunService) =>
  Effect.map(currentRunService.get, (run) => Option.getOrThrow(run).phase),
);

const startRun = (isChallengeRun: boolean) =>
  Effect.gen(function* () {
    const currentRunService = yield* CurrentRunService;

    yield* TestClock.setTime(startMs);
    yield* currentRunService.start({
      isChallengeRun,
      sudokuString,
      difficulty: DifficultyEnum.Medium,
      rating: 0,
      isRatingCeiling: false,
      maxMistakes: 3,
      dailyDayNumber: 0,
    });
    yield* currentRunService.focus(true);

    return currentRunService;
  });

describe("run clock", () => {
  it.effect(
    "counts wall time across delayed ticks, pause and resume, and scores and records the corrected time",
    () =>
      Effect.gen(function* () {
        const currentRunService = yield* startRun(false);

        yield* setTimeAfterStart(firstTickMs);
        yield* currentRunService.tick;
        yield* setTimeAfterStart(delayedTickMs);
        yield* currentRunService.tick;
        yield* setTimeAfterStart(pausedAtMs);
        yield* currentRunService.pause();
        yield* setTimeAfterStart(closedMs);
        yield* currentRunService.tick;
        yield* currentRunService.resume;
        yield* currentRunService.focus(true);
        yield* setTimeAfterStart(closedMs + placedAfterResumeMs);
        yield* currentRunService.save({
          sudokuString,
          candidates: {},
          eliminatedCandidates: {},
          cellMarks: {},
          correctCell: placedCell,
          scoredCells: emptyScoredCells,
        });
        yield* setTimeAfterStart(closedMs + finishedAfterResumeMs);
        yield* currentRunService.finish(true, false);

        const [completedGame] = yield* Effect.flatMap(
          CompletedGameService,
          (service) => service.findAll,
        );
        const finishedElapsedTime = Math.floor(
          (pausedAtMs + finishedAfterResumeMs) / millisecondsPerSecond,
        );
        const placementScore = scoring.calculate({
          scoredCells: emptyScoredCells,
          difficulty: DifficultyEnum.Medium,
          mistakes: 0,
          maxMistakes: 3,
          elapsedTime: Math.floor((pausedAtMs + placedAfterResumeMs) / millisecondsPerSecond),
        });

        expect(completedGame).toMatchObject({
          elapsedTime: finishedElapsedTime,
          score: placementScore,
        });
        expect(yield* getElapsedTime).toBe(finishedElapsedTime);
      }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect(
    "stops the clock when the run leaves the screen and drops the time a crashed run was closed",
    () =>
      Effect.gen(function* () {
        const currentRunService = yield* startRun(false);

        yield* setTimeAfterStart(stoppedAtMs);
        yield* currentRunService.stopClock;
        yield* setTimeAfterStart(closedMs);
        yield* currentRunService.tick;
        yield* currentRunService.focus(true);
        yield* setTimeAfterStart(closedMs + tickAfterReturnMs);
        yield* currentRunService.tick;
        yield* setTimeAfterStart(closedMs * 2);
        yield* currentRunService.focus(true);
        yield* setTimeAfterStart(closedMs * 2 + tickAfterReturnMs);
        yield* currentRunService.tick;

        expect(yield* getElapsedTime).toBe(
          Math.floor((stoppedAtMs + tickAfterReturnMs * 2) / millisecondsPerSecond),
        );
      }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("keeps the clock stopped when the run opens before the app is active", () =>
    Effect.gen(function* () {
      const currentRunService = yield* startRun(false);

      yield* setTimeAfterStart(closedMs);
      yield* currentRunService.focus(false);
      yield* setTimeAfterStart(closedMs * 2);
      yield* currentRunService.tick;
      yield* currentRunService.focus(true);
      yield* setTimeAfterStart(closedMs * 2 + tickAfterReturnMs);
      yield* currentRunService.tick;

      expect(yield* getElapsedTime).toBe(Math.floor(tickAfterReturnMs / millisecondsPerSecond));
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("keeps playing after a link's brief leave and pauses after a real one", () =>
    Effect.gen(function* () {
      const currentRunService = yield* startRun(false);

      yield* setTimeAfterStart(stoppedAtMs);
      yield* currentRunService.pause(false);
      yield* setTimeAfterStart(stoppedAtMs + linkDeliveryMs);

      expect(yield* currentRunService.returnFromAway(briefAwayMs)).toBe(true);
      expect(yield* getPhase).toBe(RunPhaseEnum.PLAYING);

      yield* setTimeAfterStart(stoppedAtMs + linkDeliveryMs + tickAfterReturnMs);
      yield* currentRunService.pause(false);
      yield* setTimeAfterStart(closedMs);
      yield* currentRunService.tick;

      expect(yield* currentRunService.returnFromAway(briefAwayMs)).toBe(false);
      expect(yield* getPhase).toBe(RunPhaseEnum.PAUSED);

      yield* currentRunService.resume;

      expect(yield* currentRunService.returnFromAway(briefAwayMs)).toBe(false);
      expect(yield* getPhase).toBe(RunPhaseEnum.PLAYING);

      expect(yield* getElapsedTime).toBe(
        Math.floor((stoppedAtMs + tickAfterReturnMs) / millisecondsPerSecond),
      );
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("keeps a challenge clock running while the player is away", () =>
    Effect.gen(function* () {
      const currentRunService = yield* startRun(true);

      yield* currentRunService.leaveRun;
      yield* currentRunService.stopClock;
      yield* setTimeAfterStart(challengeAwayMs);
      yield* currentRunService.focus(true);

      expect(yield* getElapsedTime).toBe(challengeAwayMs / millisecondsPerSecond);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("stops a challenge clock when the board is solved", () =>
    Effect.gen(function* () {
      const currentRunService = yield* startRun(true);
      const run = Option.getOrThrow(yield* currentRunService.get);

      yield* currentRunService.load({ ...run, sudokuString: solvedString });
      yield* setTimeAfterStart(challengeAwayMs);
      yield* currentRunService.focus(true);
      yield* currentRunService.tick;

      expect(yield* getElapsedTime).toBe(0);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("does not pause a solved board whose win is still being saved", () =>
    Effect.gen(function* () {
      const currentRunService = yield* startRun(false);
      const run = Option.getOrThrow(yield* currentRunService.get);

      yield* currentRunService.load({ ...run, sudokuString: solvedString });
      yield* currentRunService.pause();
      yield* currentRunService.pause(false);

      expect(yield* getPhase).toBe(RunPhaseEnum.PLAYING);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect(
    "finishes in the background after pending writes and hands the finished run to the reset",
    () =>
      Effect.gen(function* () {
        const currentRunService = yield* startRun(false);
        const pendingWrites = yield* Deferred.make<boolean>();
        yield* Effect.forkChild(
          currentRunService.writeAfter(Effect.void, Deferred.await(pendingWrites)),
          { startImmediately: true },
        );
        const finishFiber = yield* Effect.forkChild(currentRunService.finish(true, false));

        yield* Effect.yieldNow;
        yield* Fiber.interrupt(finishFiber);

        const resetFiber = yield* Effect.forkChild(currentRunService.reset);

        yield* Effect.yieldNow;

        expect(resetFiber.pollUnsafe()).toBeUndefined();

        yield* Deferred.succeed(pendingWrites, true);

        expect(Option.getOrThrow(yield* Fiber.join(resetFiber))).toMatchObject({
          phase: RunPhaseEnum.FINISHED,
          hasNewPersonalBestScore: false,
        });
        expect(
          yield* Effect.flatMap(CompletedGameService, (service) => service.findAll),
        ).toHaveLength(1);
        expect(
          Option.isNone(yield* Effect.flatMap(CurrentRunService, (service) => service.get)),
        ).toBe(true);
      }).pipe(Effect.provide(ProgressTestLayer)),
  );
});
