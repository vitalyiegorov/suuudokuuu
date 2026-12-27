import { expect } from "bun:test";

import { describe, it } from "@effect/vitest";
import { TimelineEventKindEnum } from "@suuudokuuu/encoder";
import { DifficultyEnum, emptyScoredCells } from "@suuudokuuu/generator";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as Fiber from "effect/Fiber";
import * as Latch from "effect/Latch";
import * as Option from "effect/Option";
import * as Ref from "effect/Ref";
import * as TestClock from "effect/testing/TestClock";

import { CompletedGameService } from "../../src/completed-game/service/completed-game.service.ts";
import { initialCurrentRun } from "../../src/current-run/constant/initial-current-run.constant.ts";
import { RunPhaseEnum } from "../../src/current-run/enum/run-phase.enum.ts";
import { CurrentRunService } from "../../src/current-run/service/current-run.service.ts";
import { getDayNumber } from "../../src/current-run/util/get-day-number.util.ts";
import { DifficultyStatsService } from "../../src/difficulty-stats/service/difficulty-stats.service.ts";
import { PlayerStatsService } from "../../src/player-stats/service/player-stats.service.ts";
import { SudokuScoring } from "../../src/scoring/class/sudoku-scoring.class.ts";
import { defaultScoringConfig } from "../../src/scoring/constant/default-scoring-config.constant.ts";
import { ProgressTestLayer } from "../@generic/layer/progress-test.layer.ts";

import type { CurrentRunType } from "../../src/current-run/type/current-run.type.ts";

const startedSudokuString =
  "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
const millisecondsPerSecond = 1000;
const dayInMilliseconds = 86_400_000;
const firstDayMs = 1_728_000_000_000;
const firstDay = getDayNumber(firstDayMs);
const wallClockStartMs = 1_000_000;
const anchoredElapsedTime = 10;
const returnedElapsedTime = 25;
const scoring = new SudokuScoring(defaultScoringConfig);
const placedCell = { x: 2, y: 0, value: 4, group: 0 };
const placedSudokuString = `534${startedSudokuString.slice(3)}`;
const placedCandidates = { "1-1": [2, 7] };
const thinkTime = 12;
const penaltyParams = { difficulty: DifficultyEnum.Medium, maxMistakes: 3 };
const placementScore = scoring.calculate({
  ...penaltyParams,
  scoredCells: emptyScoredCells,
  mistakes: 0,
  elapsedTime: thinkTime,
});

const saveRun = (run: Partial<CurrentRunType> = {}) =>
  Effect.flatMap(CurrentRunService, (currentRunService) =>
    currentRunService.start({
      ...initialCurrentRun,
      sudokuString: startedSudokuString,
      difficulty: DifficultyEnum.Medium,
      ...run,
    }),
  );

const enterNewRun = <E>(
  storeRun: (service: CurrentRunService["Service"]) => Effect.Effect<void>,
  openRun: Effect.Effect<void, E>,
) => Effect.flatMap(CurrentRunService, (service) => service.enter(storeRun(service), openRun));

const getRun = Effect.flatMap(CurrentRunService, (currentRunService) => currentRunService.get).pipe(
  Effect.map(Option.getOrThrow),
);

const getMediumStats = Effect.flatMap(DifficultyStatsService, (service) =>
  service.findByDifficulty(DifficultyEnum.Medium),
);
const getCompletedGames = Effect.flatMap(CompletedGameService, (service) => service.findAll);
const getPlayerStats = Effect.flatMap(
  PlayerStatsService,
  (playerStatsService) => playerStatsService.get,
);

const finishRun = (run: Partial<CurrentRunType>, isWon: boolean, isChallenge: boolean) =>
  Effect.gen(function* () {
    const currentRunService = yield* CurrentRunService;

    yield* saveRun(run);
    yield* currentRunService.finish(isWon, isChallenge);
  });

const placeClassifiedCell = Effect.gen(function* () {
  const currentRunService = yield* CurrentRunService;

  yield* saveRun({
    elapsedTime: thinkTime,
    undoneMoves: [{ kind: TimelineEventKindEnum.Cell, cellIndex: 0, value: 1, ts: 1 }],
  });
  yield* currentRunService.save({
    sudokuString: placedSudokuString,
    candidates: placedCandidates,
    eliminatedCandidates: {},
    correctCell: placedCell,
    scoredCells: emptyScoredCells,
  });
  yield* currentRunService.classifyMove({
    cell: placedCell,
    technique: SolutionTechniqueEnum.NakedSingle,
  });
  yield* currentRunService.classifyMove({
    cell: placedCell,
    technique: SolutionTechniqueEnum.HiddenSingle,
  });

  return currentRunService;
});

describe("CurrentRunService", () => {
  it.effect("keeps the saved run when the new game fails before it is stored", () =>
    Effect.gen(function* () {
      yield* saveRun();
      const savedRun = yield* getRun;

      const exit = yield* Effect.exit(
        enterNewRun(() => Effect.die("the new game was not stored"), Effect.void),
      );

      expect(Exit.isFailure(exit)).toBe(true);
      expect(yield* getRun).toStrictEqual(savedRun);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("removes the new run when opening it fails after it was stored", () =>
    Effect.gen(function* () {
      const currentRunService = yield* CurrentRunService;

      yield* saveRun();
      const failure = yield* Effect.flip(
        enterNewRun(
          (service) => service.load({ ...initialCurrentRun, sudokuString: placedSudokuString }),
          Effect.fail("the board did not open"),
        ),
      );

      expect(failure).toBe("the board did not open");
      expect(Option.isNone(yield* currentRunService.get)).toBe(true);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("finishes opening a stored run when the player leaves meanwhile", () =>
    Effect.gen(function* () {
      const stored = yield* Latch.make();
      const opened = yield* Ref.make(false);

      yield* saveRun();
      const entering = yield* Effect.forkChild(
        enterNewRun(
          (service) =>
            Effect.andThen(
              service.load({ ...initialCurrentRun, sudokuString: placedSudokuString }),
              stored.open,
            ),
          Effect.andThen(Effect.yieldNow, Ref.set(opened, true)),
        ),
      );
      yield* stored.await;
      yield* Fiber.interrupt(entering);

      expect(yield* Ref.get(opened)).toBe(true);
      expect((yield* getRun).sudokuString).toBe(placedSudokuString);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect(
    "separates pausing the timer from showing the pause screen and never pauses a challenge run",
    () =>
      Effect.gen(function* () {
        const currentRunService = yield* CurrentRunService;

        yield* saveRun();
        yield* currentRunService.pause(false);
        expect((yield* getRun).phase).toBe(RunPhaseEnum.AWAY);
        expect(yield* currentRunService.focus(true)).toStrictEqual({
          isChallengeRun: false,
          shouldRunTimer: true,
        });
        expect((yield* getRun).phase).toBe(RunPhaseEnum.PLAYING);

        yield* currentRunService.pause();
        expect((yield* getRun).phase).toBe(RunPhaseEnum.PAUSED);
        expect(yield* currentRunService.focus(true)).toStrictEqual({
          isChallengeRun: false,
          shouldRunTimer: false,
        });

        yield* saveRun({ isChallengeRun: true });
        yield* currentRunService.pause();

        expect((yield* getRun).phase).toBe(RunPhaseEnum.PLAYING);
      }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect(
    "keeps a finished run finished when the board regains focus, is paused or resumed",
    () =>
      Effect.gen(function* () {
        const currentRunService = yield* CurrentRunService;

        yield* finishRun(
          {
            isChallengeRun: true,
            wallClockStartMs: 1,
            timelineEvents: [{ kind: TimelineEventKindEnum.Away, ts: 0 }],
          },
          true,
          true,
        );
        const finishedChallengeRun = yield* getRun;

        expect(yield* currentRunService.focus(true)).toStrictEqual({
          isChallengeRun: true,
          shouldRunTimer: false,
        });
        expect(yield* getRun).toStrictEqual(finishedChallengeRun);

        yield* finishRun({}, false, false);
        yield* currentRunService.pause(false);
        yield* currentRunService.resume;

        expect(yield* currentRunService.focus(true)).toStrictEqual({
          isChallengeRun: false,
          shouldRunTimer: false,
        });
        expect((yield* getRun).phase).toBe(RunPhaseEnum.FINISHED);
      }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect(
    "anchors and fast-forwards the challenge clock from wall time and records the time away",
    () =>
      Effect.gen(function* () {
        const currentRunService = yield* CurrentRunService;

        yield* TestClock.setTime(wallClockStartMs + anchoredElapsedTime * millisecondsPerSecond);
        yield* saveRun({ isChallengeRun: true, elapsedTime: anchoredElapsedTime });
        yield* currentRunService.focus(true);

        expect((yield* getRun).wallClockStartMs).toBe(wallClockStartMs);

        yield* currentRunService.leaveRun;
        yield* currentRunService.leaveRun;
        yield* TestClock.setTime(wallClockStartMs + returnedElapsedTime * millisecondsPerSecond);
        yield* currentRunService.returnToRun;

        const { elapsedTime, timelineEvents } = yield* getRun;

        expect(elapsedTime).toBe(returnedElapsedTime);
        expect(timelineEvents).toStrictEqual([
          { kind: TimelineEventKindEnum.Away, ts: anchoredElapsedTime },
          { kind: TimelineEventKindEnum.Return, ts: returnedElapsedTime - anchoredElapsedTime },
        ]);
      }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("drops a sub-second away blip and records markers only in challenge runs", () =>
    Effect.gen(function* () {
      const currentRunService = yield* CurrentRunService;

      yield* saveRun();
      yield* currentRunService.leaveRun;
      yield* currentRunService.screenshot;

      expect((yield* getRun).timelineEvents).toStrictEqual([]);

      yield* saveRun({ isChallengeRun: true, wallClockStartMs: 1 });
      yield* currentRunService.leaveRun;
      yield* currentRunService.returnToRun;
      yield* currentRunService.screenshot;

      expect((yield* getRun).timelineEvents).toStrictEqual([
        { kind: TimelineEventKindEnum.Screenshot, ts: 0 },
      ]);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("loads a shared run resumed with a fresh wall clock and resets it", () =>
    Effect.gen(function* () {
      const currentRunService = yield* CurrentRunService;

      yield* TestClock.setTime(wallClockStartMs);
      yield* saveRun({ phase: RunPhaseEnum.PAUSED, challengeState: "rival" });
      yield* currentRunService.load(yield* getRun);

      expect(yield* getRun).toMatchObject({ phase: RunPhaseEnum.PLAYING, wallClockStartMs });

      yield* currentRunService.reset;

      expect(Exit.isFailure(yield* Effect.exit(getRun))).toBe(true);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("scores a placement, mirrors the engine field and attaches its technique once", () =>
    Effect.gen(function* () {
      yield* placeClassifiedCell;

      const run = yield* getRun;
      expect(run).toStrictEqual({
        ...run,
        sudokuString: placedSudokuString,
        candidates: placedCandidates,
        score: placementScore,
        undoneMoves: [],
        timelineEvents: [
          {
            kind: TimelineEventKindEnum.Cell,
            cellIndex: 2,
            value: 4,
            ts: thinkTime,
            score: placementScore,
            technique: SolutionTechniqueEnum.NakedSingle,
          },
        ],
      });
      expect((yield* getPlayerStats).techniqueUsageCounts).toStrictEqual({
        [SolutionTechniqueEnum.NakedSingle]: 1,
      });
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect(
    "undoes a placement for its points plus the undo penalty and redoes it with a fresh think time",
    () =>
      Effect.gen(function* () {
        const currentRunService = yield* placeClassifiedCell;
        const fieldState = {
          sudokuString: startedSudokuString,
          candidates: {},
          eliminatedCandidates: {},
        };

        yield* currentRunService.undo(fieldState);

        const undoneRun = yield* getRun;

        expect(undoneRun).toMatchObject({
          sudokuString: startedSudokuString,
          score: 0,
          timelineEvents: [],
        });
        expect(undoneRun.undoneMoves.length).toBe(1);
        expect((yield* getPlayerStats).techniqueUsageCounts).toStrictEqual({});

        yield* currentRunService.undo(fieldState);
        yield* currentRunService.redo({
          sudokuString: placedSudokuString,
          candidates: placedCandidates,
          eliminatedCandidates: {},
        });

        const redoneRun = yield* getRun;

        expect(redoneRun).toMatchObject({ score: placementScore, undoneMoves: [] });
        expect(redoneRun.timelineEvents.map((event) => event.ts)).toStrictEqual([thinkTime]);
        expect((yield* getPlayerStats).techniqueUsageCounts).toStrictEqual({
          [SolutionTechniqueEnum.NakedSingle]: 1,
        });
      }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect(
    "records the technique a hint used and keeps hint-applied placements out of the arsenal across undo and redo",
    () =>
      Effect.gen(function* () {
        const currentRunService = yield* CurrentRunService;
        const fieldState = {
          sudokuString: placedSudokuString,
          candidates: {},
          eliminatedCandidates: {},
        };

        yield* saveRun();
        yield* currentRunService.openHint(SolutionTechniqueEnum.Guess);
        yield* currentRunService.hint([]);
        yield* currentRunService.save({
          ...fieldState,
          correctCell: placedCell,
          scoredCells: emptyScoredCells,
          hintTechnique: SolutionTechniqueEnum.Guess,
        });
        yield* currentRunService.classifyMove({
          cell: placedCell,
          technique: SolutionTechniqueEnum.NakedSingle,
        });

        expect((yield* getRun).timelineEvents.at(-1)).toMatchObject({
          kind: TimelineEventKindEnum.Cell,
          technique: SolutionTechniqueEnum.Guess,
          hinted: true,
        });

        yield* currentRunService.undo({ ...fieldState, sudokuString: startedSudokuString });
        yield* currentRunService.redo(fieldState);

        expect((yield* getRun).timelineEvents.at(-1)).toMatchObject({
          technique: SolutionTechniqueEnum.Guess,
          hinted: true,
        });
        expect((yield* getPlayerStats).techniqueUsageCounts).toStrictEqual({});
      }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("charges a hint, strikes its eliminations and clears the redo stack", () =>
    Effect.gen(function* () {
      const currentRunService = yield* CurrentRunService;
      const hintPenalty = scoring.calculateHintPenalty(penaltyParams);

      yield* saveRun({
        score: hintPenalty + 1,
        candidates: placedCandidates,
        undoneMoves: [{ kind: TimelineEventKindEnum.Cell, cellIndex: 0, value: 1, ts: 1 }],
      });
      yield* currentRunService.hint([
        { cell: { x: 1, y: 1, value: 0, group: 0 }, value: 7 },
        { cell: { x: 5, y: 5, value: 0, group: 0 }, value: 7 },
      ]);
      yield* currentRunService.hint([]);

      const run = yield* getRun;
      expect(run).toStrictEqual({
        ...run,
        score: 0,
        candidates: { "1-1": [2] },
        eliminatedCandidates: { "1-1": [7], "5-5": [7] },
        undoneMoves: [],
        timelineEvents: [],
      });
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("records mistakes, challenge pencil marks and the auto candidates assist once", () =>
    Effect.gen(function* () {
      const currentRunService = yield* CurrentRunService;
      const inputState = { inputMode: "candidate" as const, showAutoCandidates: true };

      yield* saveRun({ isChallengeRun: true });
      yield* currentRunService.mistake(placedCell);
      yield* currentRunService.toggleCellCandidate({
        candidates: placedCandidates,
        cell: placedCell,
      });
      yield* currentRunService.toggleAutoCandidates(inputState);
      yield* currentRunService.toggleAutoCandidates(inputState);

      const run = yield* getRun;
      expect(run).toStrictEqual({
        ...run,
        ...inputState,
        mistakes: 1,
        candidates: placedCandidates,
        timelineEvents: [
          { kind: TimelineEventKindEnum.Mistake, cellIndex: 2, value: 4, ts: 0 },
          { kind: TimelineEventKindEnum.Pencil, cellIndex: 2, value: 4, ts: 0 },
          { kind: TimelineEventKindEnum.AutoCandidates, ts: 0 },
        ],
      });
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("records wins, personal bests, best rating, the replay and the daily streak", () =>
    Effect.gen(function* () {
      yield* TestClock.setTime(firstDayMs);
      yield* finishRun(
        { score: 500, elapsedTime: 100, rating: 3.4, dailyDayNumber: firstDay },
        true,
        false,
      );

      expect(yield* getRun).toMatchObject({
        hasNewPersonalBestScore: true,
        phase: RunPhaseEnum.FINISHED,
      });

      yield* TestClock.setTime(firstDayMs + dayInMilliseconds);
      yield* finishRun(
        {
          score: 300,
          elapsedTime: 50,
          rating: 2,
          mistakes: 1,
          maxMistakes: 0,
          dailyDayNumber: firstDay + 1,
        },
        true,
        true,
      );

      expect((yield* getRun).hasNewPersonalBestScore).toBe(false);
      expect(yield* getMediumStats).toMatchObject({
        gamesCompleted: 2,
        gamesWon: 2,
        gamesWonWithoutMistakes: 1,
        hardcoreWon: 1,
        challengesWon: 1,
        bestScore: 500,
        bestTime: 50,
        averageTime: 75,
        bestRating: 3.4,
      });
      expect((yield* getCompletedGames).map((game) => game.score)).toStrictEqual([300, 500]);
      expect(yield* getPlayerStats).toMatchObject({
        playedDayNumbers: [firstDay, firstDay + 1],
        dailyCompletedDayNumbers: [firstDay, firstDay + 1],
        dailyBestStreak: 2,
      });
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("counts a hinted win as played and won but not as clean or a personal best", () =>
    Effect.gen(function* () {
      yield* finishRun({ score: 500, elapsedTime: 100, rating: 3.4 }, true, false);
      yield* finishRun(
        {
          score: 900,
          elapsedTime: 40,
          rating: 8.5,
          isRatingCeiling: true,
          timelineEvents: [{ kind: TimelineEventKindEnum.Hint, ts: 0 }],
        },
        true,
        false,
      );

      expect((yield* getRun).hasNewPersonalBestScore).toBe(false);
      expect(yield* getMediumStats).toMatchObject({
        gamesCompleted: 2,
        gamesWon: 2,
        gamesWonWithoutMistakes: 1,
        bestRating: 3.4,
        bestScore: 500,
        bestTime: 100,
        averageTime: 70,
        isBestRatingCeiling: false,
      });
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect(
    "records a won daily result against the day it started on and no daily day for an ordinary win",
    () =>
      Effect.gen(function* () {
        yield* TestClock.setTime(firstDayMs + dayInMilliseconds);
        yield* finishRun(
          { score: 700, elapsedTime: 420, mistakes: 2, dailyDayNumber: firstDay },
          true,
          false,
        );
        yield* finishRun({ score: 400, elapsedTime: 90 }, true, false);
        yield* finishRun(
          { score: 100, elapsedTime: 30, dailyDayNumber: firstDay + 1 },
          false,
          false,
        );

        const completedGameService = yield* CompletedGameService;

        expect(
          (yield* completedGameService.findAll).map((game) => game.dailyDayNumber),
        ).toStrictEqual([null, firstDay]);
        expect(
          (yield* completedGameService.findDailyResults).map(
            ({ encodedState: _encodedState, ...result }) => result,
          ),
        ).toStrictEqual([{ dailyDayNumber: firstDay, elapsedTime: 420, score: 700, mistakes: 2 }]);
      }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("records losses without a replay, a daily record or a personal best", () =>
    Effect.gen(function* () {
      yield* TestClock.setTime(firstDayMs);
      yield* finishRun({ score: 900, dailyDayNumber: firstDay }, false, true);

      expect((yield* getRun).hasNewPersonalBestScore).toBe(false);
      expect(yield* getMediumStats).toMatchObject({
        gamesCompleted: 1,
        gamesLost: 1,
        challengesLost: 1,
        averageTime: 0,
        bestScore: 0,
      });
      expect(yield* getCompletedGames).toStrictEqual([]);
      expect(yield* getPlayerStats).toMatchObject({
        playedDayNumbers: [firstDay],
        dailyCompletedDayNumbers: [],
      });
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("ignores a second finish of a run that is already finished", () =>
    Effect.gen(function* () {
      const currentRunService = yield* CurrentRunService;

      yield* TestClock.setTime(firstDayMs);
      yield* finishRun({ score: 900 }, false, false);
      yield* currentRunService.finish(true, false);

      expect(yield* getMediumStats).toMatchObject({ gamesCompleted: 1, gamesLost: 1, gamesWon: 0 });
      expect(yield* getCompletedGames).toStrictEqual([]);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("records every opened hint, applied or not, and charges it unless it is a guess", () =>
    Effect.gen(function* () {
      const currentRunService = yield* CurrentRunService;
      const hintPenalty = scoring.calculateHintPenalty(penaltyParams);

      yield* saveRun({ score: hintPenalty + 1 });
      yield* currentRunService.openHint(SolutionTechniqueEnum.Guess);

      expect((yield* getRun).score).toBe(hintPenalty + 1);

      yield* currentRunService.openHint(SolutionTechniqueEnum.NakedSingle);

      const run = yield* getRun;
      expect(run).toStrictEqual({
        ...run,
        score: 1,
        timelineEvents: [
          { kind: TimelineEventKindEnum.Hint, ts: 0 },
          { kind: TimelineEventKindEnum.Hint, ts: 0 },
        ],
      });
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("charges every revealed hint level without a timeline marker", () =>
    Effect.gen(function* () {
      const currentRunService = yield* CurrentRunService;
      const hintPenalty = scoring.calculateHintPenalty(penaltyParams);

      yield* saveRun({ score: hintPenalty * 2 + 1 });
      yield* currentRunService.revealHintLevel;
      yield* currentRunService.revealHintLevel;

      expect(yield* getRun).toMatchObject({ score: 1, timelineEvents: [] });

      yield* currentRunService.revealHintLevel;

      expect((yield* getRun).score).toBe(0);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );
});
