import { TimelineEventKindEnum } from "@suuudokuuu/encoder";
import { DifficultyEnum, emptyScoredCells } from "@suuudokuuu/generator";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import * as Effect from "effect/Effect";
import * as TestClock from "effect/testing/TestClock";

import { ReactivityKeyEnum } from "../../src/@generic/enum/reactivity-key.enum.ts";
import { CompletedGameService } from "../../src/completed-game/service/completed-game.service.ts";
import { initialCurrentRun } from "../../src/current-run/constant/initial-current-run.constant.ts";
import { RunPhaseEnum } from "../../src/current-run/enum/run-phase.enum.ts";
import { CurrentRunService } from "../../src/current-run/service/current-run.service.ts";
import { describeWriteGuarantees } from "../@generic/util/describe-write-guarantees.util.ts";
import { makeCompletedGame } from "../@generic/util/make-completed-game.util.ts";

import type { CurrentRunType } from "../../src/current-run/type/current-run.type.ts";

const startedSudokuString =
  "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";
const placedSudokuString = `534${startedSudokuString.slice(3)}`;
const placedCell = { x: 2, y: 0, value: 4, group: 0 };
const cellEvent = { kind: TimelineEventKindEnum.Cell, cellIndex: 2, value: 4, ts: 0 } as const;
const countedCellEvent = { ...cellEvent, technique: SolutionTechniqueEnum.NakedSingle };
const fieldState = { candidates: {}, cellMarks: {}, eliminatedCandidates: {} };
const inputState = { inputMode: "candidate", showAutoCandidates: true } as const;
const fullHistoryCount = 20;
const finishedAtMs = 1_000_000;
const challengeRun = { isChallengeRun: true, wallClockStartMs: 1 };
const { CompletedGames, CurrentRun, DifficultyStats, PlayerStats, RunClock } = ReactivityKeyEnum;
const runKeys = [CurrentRun, RunClock];

const saveRun = (run: Partial<CurrentRunType> = {}) =>
  Effect.flatMap(CurrentRunService, (service) =>
    service.start({
      ...initialCurrentRun,
      sudokuString: startedSudokuString,
      difficulty: DifficultyEnum.Medium,
      ...run,
    }),
  );

const fillHistory = Effect.flatMap(CompletedGameService, (service) =>
  service.merge(
    Array.from({ length: fullHistoryCount }, (_, index) => makeCompletedGame(index + 1)),
  ),
);

const onRun = (write: (service: CurrentRunService["Service"]) => Effect.Effect<unknown>) =>
  Effect.flatMap(CurrentRunService, write);

const refreshedKeys = [
  {
    name: "CurrentRunService.start",
    keys: runKeys,
    write: onRun((service) =>
      service.start({
        sudokuString: startedSudokuString,
        difficulty: DifficultyEnum.Medium,
        rating: 0,
        isRatingCeiling: false,
        isChallengeRun: false,
        maxMistakes: 3,
        dailyDayNumber: 0,
      }),
    ),
  },
  {
    name: "CurrentRunService.load",
    keys: runKeys,
    write: onRun((service) => service.load(initialCurrentRun)),
  },
  { name: "CurrentRunService.reset", keys: runKeys, write: onRun((service) => service.reset) },
  { name: "CurrentRunService.pause", keys: runKeys, write: onRun((service) => service.pause()) },
  {
    name: "CurrentRunService.returnFromAway",
    keys: runKeys,
    run: { phase: RunPhaseEnum.AWAY },
    write: onRun((service) => service.returnFromAway(0)),
  },
  { name: "CurrentRunService.resume", keys: runKeys, write: onRun((service) => service.resume) },
  { name: "CurrentRunService.tick", keys: [RunClock], write: onRun((service) => service.tick) },
  {
    name: "CurrentRunService.stopClock",
    keys: runKeys,
    write: onRun((service) => service.stopClock),
  },
  {
    name: "CurrentRunService.focus",
    keys: runKeys,
    write: onRun((service) => service.focus(true)),
  },
  {
    name: "CurrentRunService.returnToRun",
    keys: runKeys,
    write: onRun((service) => service.returnToRun),
  },
  {
    name: "CurrentRunService.leaveRun",
    keys: runKeys,
    run: challengeRun,
    write: onRun((service) => service.leaveRun),
  },
  {
    name: "CurrentRunService.screenshot",
    keys: runKeys,
    run: challengeRun,
    write: onRun((service) => service.screenshot),
  },
  {
    name: "CurrentRunService.save",
    keys: runKeys,
    write: onRun((service) =>
      service.save({
        ...fieldState,
        sudokuString: placedSudokuString,
        correctCell: placedCell,
        scoredCells: emptyScoredCells,
      }),
    ),
  },
  {
    name: "CurrentRunService.classifyMove",
    keys: [...runKeys, PlayerStats],
    write: onRun((service) =>
      service.classifyMove({ cell: placedCell, technique: SolutionTechniqueEnum.NakedSingle }),
    ),
  },
  {
    name: "CurrentRunService.openHint",
    keys: runKeys,
    write: onRun((service) => service.openHint(SolutionTechniqueEnum.Guess)),
  },
  {
    name: "CurrentRunService.revealHintLevel",
    keys: runKeys,
    write: onRun((service) => service.revealHintLevel),
  },
  { name: "CurrentRunService.hint", keys: runKeys, write: onRun((service) => service.hint([])) },
  {
    name: "CurrentRunService.undo of a counted move",
    keys: [...runKeys, PlayerStats],
    run: { sudokuString: placedSudokuString, timelineEvents: [countedCellEvent] },
    write: onRun((service) => service.undo({ ...fieldState, sudokuString: startedSudokuString })),
  },
  {
    name: "CurrentRunService.redo of a counted move",
    keys: [...runKeys, PlayerStats],
    run: { undoneMoves: [countedCellEvent] },
    write: onRun((service) => service.redo({ ...fieldState, sudokuString: placedSudokuString })),
  },
  {
    name: "CurrentRunService.mistake",
    keys: runKeys,
    write: onRun((service) => service.mistake(placedCell)),
  },
  {
    name: "CurrentRunService.toggleAutoCandidates",
    keys: runKeys,
    write: onRun((service) => service.toggleAutoCandidates(inputState)),
  },
  {
    name: "CurrentRunService.toggleInputMode",
    keys: runKeys,
    write: onRun((service) => service.toggleInputMode(inputState)),
  },
  {
    name: "CurrentRunService.toggleCellCandidate",
    keys: runKeys,
    write: onRun((service) => service.toggleCellCandidate({ candidates: {}, cell: placedCell })),
  },
  {
    name: "CurrentRunService.finish of a win",
    keys: [...runKeys, PlayerStats, DifficultyStats, CompletedGames],
    write: onRun((service) => service.finish(true, false)),
  },
  {
    name: "CurrentRunService.finish of a loss",
    keys: [...runKeys, PlayerStats, DifficultyStats],
    write: onRun((service) => service.finish(false, false)),
  },
];

describeWriteGuarantees(
  "current run writes",
  [
    {
      name: "finishing a run as won",
      operation: "DELETE",
      failingTable: "completed_games",
      changedTables: ["current_run", "player_stats", "difficulty_stats", "completed_games"],
      setup: Effect.all([TestClock.setTime(finishedAtMs), fillHistory, saveRun()], {
        concurrency: 1,
      }),
      write: onRun((service) => service.finish(true, false)),
    },
    {
      name: "a move that counts a technique",
      operation: "INSERT",
      failingTable: "player_stats",
      changedTables: ["current_run", "player_stats"],
      setup: saveRun({ timelineEvents: [cellEvent] }),
      write: onRun((service) =>
        service.classifyMove({ cell: placedCell, technique: SolutionTechniqueEnum.NakedSingle }),
      ),
    },
  ],
  refreshedKeys.map(({ run, ...refreshed }) => ({
    ...refreshed,
    setup: saveRun({ timelineEvents: [cellEvent], ...run }),
  })),
);
