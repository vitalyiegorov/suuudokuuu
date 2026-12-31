import * as Clock from "effect/Clock";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as FiberSet from "effect/FiberSet";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";

import { PlayerStatsService } from "../../player-stats/service/player-stats.service.ts";
import { RunTimeline } from "../class/run-timeline.class.ts";
import { initialCurrentRun } from "../constant/initial-current-run.constant.ts";
import { RunPhaseEnum } from "../enum/run-phase.enum.ts";
import { CurrentRunRepository } from "../repository/current-run.repository.ts";
import { makeRunWrites } from "../util/make-run-writes.util.ts";

import { FinishedRunService } from "./finished-run.service.ts";

import type { PlayerStatsType } from "../../player-stats/type/player-stats.type.ts";
import type { CurrentRunType } from "../type/current-run.type.ts";
import type { CellInterface } from "@suuudokuuu/generator";
import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

type TechniqueUsageCountsType = PlayerStatsType["techniqueUsageCounts"];
type InputStateType = Pick<CurrentRunType, "inputMode" | "showAutoCandidates">;
type StatsMoveType = (
  run: CurrentRunType,
  counts: TechniqueUsageCountsType,
) => [CurrentRunType, TechniqueUsageCountsType];

const MillisecondsPerSecond = 1000;

const resumeRun = (run: CurrentRunType): CurrentRunType => ({
  ...run,
  phase: RunPhaseEnum.PLAYING,
});

const restartRunClock = (run: CurrentRunType, nowMs: number): CurrentRunType =>
  run.isChallengeRun && run.clockCheckpointMs > 0 ? run : { ...run, clockCheckpointMs: nowMs };

const pauseRun = (run: CurrentRunType, shouldShowPauseScreen: boolean): CurrentRunType =>
  run.isChallengeRun || run.phase === RunPhaseEnum.FINISHED || !run.sudokuString.includes(".")
    ? run
    : { ...run, phase: shouldShowPauseScreen ? RunPhaseEnum.PAUSED : RunPhaseEnum.AWAY };

const anchorChallengeClock = (run: CurrentRunType, nowMs: number): CurrentRunType =>
  run.wallClockStartMs === 0
    ? { ...run, wallClockStartMs: nowMs - run.elapsedTime * MillisecondsPerSecond }
    : run;

export class CurrentRunService extends Context.Service<CurrentRunService>()(
  "@suuudokuuu/progress/CurrentRunService",
  {
    make: Effect.gen(function* () {
      const { releaseDeferredWrite, write, writeAfter } = yield* makeRunWrites;
      const currentRunRepository = yield* CurrentRunRepository;
      const playerStatsService = yield* PlayerStatsService;
      const finishedRunService = yield* FinishedRunService;

      const finishingRuns = yield* FiberSet.make();

      const applyStatsMove = Effect.fnUntraced(function* (statsMove: StatsMoveType) {
        const currentRun = yield* currentRunRepository.get;

        if (Option.isNone(currentRun)) {
          return;
        }

        const playerStats = yield* playerStatsService.get;
        const [nextRun, techniqueUsageCounts] = statsMove(
          currentRun.value,
          playerStats.techniqueUsageCounts,
        );

        if (nextRun !== currentRun.value) {
          yield* currentRunRepository.save(nextRun);
        }

        if (techniqueUsageCounts !== playerStats.techniqueUsageCounts) {
          yield* playerStatsService.save({ ...playerStats, techniqueUsageCounts });
        }
      });
      const tickClock = Effect.flatMap(Clock.currentTimeMillis, currentRunRepository.tick);
      const updateRunWithStats = (statsMove: StatsMoveType) =>
        write(Effect.andThen(tickClock, applyStatsMove(statsMove))).pipe(Effect.orDie);
      const updateRun = (update: (run: CurrentRunType) => CurrentRunType) =>
        updateRunWithStats((run, counts) => [update(run), counts]);
      const returnToCurrentRun = Effect.flatMap(Clock.currentTimeMillis, (nowMs) =>
        updateRun((run) =>
          new RunTimeline(restartRunClock(anchorChallengeClock(run, nowMs), nowMs)).markReturn(),
        ),
      );

      const reset = Effect.andThen(
        FiberSet.awaitEmpty(finishingRuns),
        write(Effect.tap(currentRunRepository.get, () => currentRunRepository.remove)),
      ).pipe(Effect.orDie);

      return {
        get: currentRunRepository.get,
        start: (
          setup: Pick<
            CurrentRunType,
            | "dailyDayNumber"
            | "difficulty"
            | "isChallengeRun"
            | "isRatingCeiling"
            | "maxMistakes"
            | "rating"
            | "sudokuString"
          > &
            Partial<CurrentRunType>,
        ) =>
          write(currentRunRepository.save({ ...initialCurrentRun, ...setup })).pipe(Effect.orDie),
        load: Effect.fn("CurrentRunService.load")(function* (run: CurrentRunType) {
          const nowMs = yield* Clock.currentTimeMillis;
          const needsWallClock = run.challengeState !== "" || run.isChallengeRun;

          yield* write(
            currentRunRepository.save(
              restartRunClock(
                resumeRun({ ...run, ...(needsWallClock && { wallClockStartMs: nowMs }) }),
                nowMs,
              ),
            ),
          );
        }, Effect.orDie),
        enter: <A, E, R>(storeRun: Effect.Effect<void>, openRun: Effect.Effect<A, E, R>) =>
          Effect.uninterruptible(
            Effect.andThen(
              storeRun,
              Effect.onError(openRun, () => reset),
            ),
          ),
        reset,
        pause: (shouldShowPauseScreen = true) =>
          updateRun((run) => pauseRun(run, shouldShowPauseScreen)),
        returnFromAway: Effect.fn("CurrentRunService.returnFromAway")(
          function* (briefAwayMs: number) {
            const nowMs = yield* Clock.currentTimeMillis;
            const currentRun = yield* currentRunRepository.get;

            if (Option.isNone(currentRun) || currentRun.value.phase !== RunPhaseEnum.AWAY) {
              return false;
            }

            const isBriefAway = nowMs - currentRun.value.clockCheckpointMs <= briefAwayMs;

            yield* currentRunRepository.save(
              isBriefAway
                ? restartRunClock(resumeRun(currentRun.value), nowMs)
                : pauseRun(currentRun.value, true),
            );

            return isBriefAway;
          },
          write,
          Effect.orDie,
        ),
        resume: Effect.flatMap(Clock.currentTimeMillis, (nowMs) =>
          write(
            applyStatsMove((run, counts) => [
              run.phase === RunPhaseEnum.FINISHED ? run : restartRunClock(resumeRun(run), nowMs),
              counts,
            ]),
          ),
        ).pipe(Effect.orDie),
        tick: write(tickClock).pipe(Effect.orDie),
        stopClock: updateRun((run) =>
          run.isChallengeRun ? run : { ...run, clockCheckpointMs: 0 },
        ),
        focus: Effect.fn("CurrentRunService.focus")(
          function* (shouldStartClock: boolean) {
            const nowMs = yield* Clock.currentTimeMillis;
            const currentRun = yield* currentRunRepository.get;

            if (Option.isNone(currentRun)) {
              return { isChallengeRun: false, shouldRunTimer: false };
            }

            const { isChallengeRun, phase } = currentRun.value;
            const shouldRunTimer = phase === RunPhaseEnum.PLAYING || phase === RunPhaseEnum.AWAY;

            if (!shouldRunTimer) {
              return { isChallengeRun, shouldRunTimer };
            }

            yield* isChallengeRun
              ? returnToCurrentRun
              : currentRunRepository.save(
                  restartRunClock(resumeRun(currentRun.value), shouldStartClock ? nowMs : 0),
                );

            return { isChallengeRun, shouldRunTimer };
          },
          write,
          Effect.orDie,
        ),
        returnToRun: returnToCurrentRun,
        leaveRun: updateRun((run) => (run.isChallengeRun ? new RunTimeline(run).markAway() : run)),
        screenshot: updateRun((run) =>
          run.isChallengeRun ? new RunTimeline(run).markScreenshot() : run,
        ),
        save: (move: Parameters<RunTimeline["addMove"]>[0]) =>
          updateRun((run) => new RunTimeline(run).addMove(move)),
        classifyMove: (move: Parameters<RunTimeline["classifyMove"]>[1]) =>
          updateRunWithStats((run, counts) => new RunTimeline(run).classifyMove(counts, move)),
        openHint: (technique: SolutionTechniqueEnum) =>
          updateRun((run) => new RunTimeline(run).openHint(technique)),
        revealHintLevel: updateRun((run) => new RunTimeline(run).chargeHintLevel()),
        hint: (eliminations: Parameters<RunTimeline["applyHint"]>[0]) =>
          updateRun((run) => new RunTimeline(run).applyHint(eliminations)),
        undo: (fieldState: Parameters<RunTimeline["undoMove"]>[1]) =>
          updateRunWithStats((run, counts) => new RunTimeline(run).undoMove(counts, fieldState)),
        redo: (fieldState: Parameters<RunTimeline["redoMove"]>[1]) =>
          updateRunWithStats((run, counts) => new RunTimeline(run).redoMove(counts, fieldState)),
        mistake: (cell: CellInterface) => updateRun((run) => new RunTimeline(run).addMistake(cell)),
        toggleAutoCandidates: (inputState: InputStateType) =>
          updateRun((run) => new RunTimeline(run).toggleAutoCandidates(inputState)),
        toggleInputMode: (inputState: InputStateType) =>
          updateRun((run) => ({ ...run, ...inputState })),
        toggleCellCandidate: (payload: Parameters<RunTimeline["toggleCellCandidate"]>[0]) =>
          updateRun((run) => new RunTimeline(run).toggleCellCandidate(payload)),
        markCells: (cellMarks: CurrentRunType["cellMarks"]) =>
          updateRun((run) => ({ ...run, cellMarks, undoneMoves: [] })),
        finish: (
          isWon: boolean,
          isChallenge: boolean,
          pendingWrites: Effect.Effect<unknown> = Effect.void,
        ) =>
          FiberSet.run(
            finishingRuns,
            releaseDeferredWrite.pipe(
              Effect.andThen(pendingWrites),
              Effect.andThen(write(finishedRunService.record(isWon, isChallenge))),
              Effect.orDie,
            ),
          ).pipe(Effect.flatMap(Fiber.join)),
        writeAfter: <A, E>(delay: Effect.Effect<unknown>, writes: Effect.Effect<A, never, E>) =>
          writeAfter(delay, writes).pipe(Effect.orDie),
      };
    }),
  },
) {
  static readonly layer = Layer.effect(CurrentRunService, CurrentRunService.make).pipe(
    Layer.provide(
      Layer.mergeAll(
        CurrentRunRepository.layer,
        PlayerStatsService.layer,
        FinishedRunService.layer,
      ),
    ),
  );
}
