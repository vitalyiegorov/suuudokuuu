import { FieldEngine } from "@suuudokuuu/field-core";
import { defaultSudokuConfig, getFieldCell } from "@suuudokuuu/generator";
import { CurrentRunService, SettingsService } from "@suuudokuuu/progress";
import {
  getDailyDateString,
  getDailyDayNumber,
  getDailyDifficulty,
  getDailyPuzzleSeed,
  getMatchingEntryCellIndexes,
  isImportedPuzzleCompleted,
} from "@suuudokuuu/puzzle-forge";
import * as Clock from "effect/Clock";
import * as Effect from "effect/Effect";

import { isDefined, isNotEmptyArray } from "@rnw-community/shared";

import { PuzzleGenerationService } from "../../puzzle/service/puzzle-generation.service.ts";
import { awaitCurrentRunRefresh } from "../util/await-current-run-refresh.util.ts";
import { gameCreateEngine } from "../util/game-create-engine.util.ts";
import { gameGetFieldStatePayload } from "../util/game-get-field-state-payload.util.ts";

import { useGameCreationRunner } from "./use-game-creation-runner.hook.ts";
import { useGameEngineState } from "./use-game-engine-state.hook.ts";
import { useOpenBoard } from "./use-open-board.hook.ts";

import type { GameContextValueInterface } from "../interface/game-context-value.interface.ts";
import type { GameSetupInterface } from "../interface/game-setup.interface.ts";
import type { CurrentRunType } from "@suuudokuuu/progress";
import type { SerializedPuzzleInterface } from "@suuudokuuu/puzzle-forge";

const boardOpenTimeoutMilliseconds = 1000;

type GameRunSetupType = Pick<
  CurrentRunType,
  "dailyDayNumber" | "difficulty" | "isChallengeRun" | "maxMistakes"
>;

const getReplayedCellIndexes = (
  { sudokuString, solutionString }: SerializedPuzzleInterface,
  entryString: string,
): readonly number[] =>
  isImportedPuzzleCompleted(sudokuString, entryString, solutionString)
    ? []
    : getMatchingEntryCellIndexes(entryString, solutionString);

const replayEntries = Effect.fn("replayEntries")(function* (
  nextEngine: FieldEngine,
  entryString: string,
  replayedCellIndexes: readonly number[],
) {
  const currentRunService = yield* CurrentRunService;

  for (const index of replayedCellIndexes) {
    const move = nextEngine.placeValue(
      getFieldCell(nextEngine.Sudoku.Field, {
        x: index % defaultSudokuConfig.fieldSize,
        y: Math.floor(index / defaultSudokuConfig.fieldSize),
      }),
      Number(entryString[index]),
    );

    if (isDefined(move)) {
      yield* currentRunService.save({
        ...gameGetFieldStatePayload(nextEngine),
        correctCell: move.cell,
        scoredCells: move.scoredCells,
      });
    }
  }

  return gameCreateEngine(nextEngine.serialize());
});

const savedGameSetup = Effect.map(
  Effect.flatMap(SettingsService, (settingsService) => settingsService.get),
  ({ lastGameChallengeMode, lastGameDifficulty, lastGameMaxMistakes }) => ({
    dailyDayNumber: 0,
    difficulty: lastGameDifficulty,
    isChallengeRun: lastGameChallengeMode,
    maxMistakes: lastGameMaxMistakes,
  }),
);

const dailyGame = Effect.map(Clock.currentTimeMillis, (milliseconds) => {
  const dateString = getDailyDateString(milliseconds);

  return {
    dailyDayNumber: getDailyDayNumber(dateString),
    difficulty: getDailyDifficulty(dateString),
    isChallengeRun: false,
    seed: getDailyPuzzleSeed(dateString),
  };
});

export const useGameCreation = () => {
  const { isCreatingGame, runGameCreation, handleInvalidGame } = useGameCreationRunner();
  const openBoard = useOpenBoard();
  const [engine, setEngine] = useGameEngineState(handleInvalidGame);

  const enterRun = Effect.fn("enterRun")(function* <E>(
    storeRun: (service: CurrentRunService["Service"]) => Effect.Effect<void>,
    openEngine: Effect.Effect<FieldEngine, E, CurrentRunService>,
  ) {
    const currentRunService = yield* CurrentRunService;

    yield* currentRunService.enter(
      storeRun(currentRunService),
      openEngine.pipe(
        Effect.tap((nextEngine) => Effect.sync(() => setEngine(nextEngine))),
        Effect.andThen(awaitCurrentRunRefresh),
      ),
    );

    openBoard();
    yield* Effect.sleep(boardOpenTimeoutMilliseconds);
  });

  const createFromState = (newState: CurrentRunType) =>
    runGameCreation(
      Effect.suspend(() =>
        enterRun((service) => service.load(newState), Effect.succeed(gameCreateEngine(newState))),
      ),
    );

  const startRun = (setup: GameRunSetupType, puzzle: SerializedPuzzleInterface, entryString = "") =>
    Effect.suspend(() => {
      const { sudokuString, solutionString, rating, isRatingCeiling } = puzzle;
      const nextEngine = new FieldEngine({
        sudokuString,
        solutionString,
        difficulty: setup.difficulty,
      });
      const replayedCellIndexes = getReplayedCellIndexes(puzzle, entryString);

      return enterRun(
        (service) => service.start({ ...setup, sudokuString, rating, isRatingCeiling }),
        isNotEmptyArray(replayedCellIndexes)
          ? replayEntries(nextEngine, entryString, replayedCellIndexes)
          : Effect.succeed(nextEngine),
      );
    });

  const startForgedGame = (setup: GameRunSetupType, seed?: number) =>
    Effect.flatMap(PuzzleGenerationService, (service) =>
      service.generate(setup.difficulty, seed),
    ).pipe(Effect.flatMap((puzzle) => startRun(setup, puzzle)));

  const createFromImport: GameContextValueInterface["createFromImport"] = (
    sudokuString,
    { difficulty, ...puzzle },
    entryString,
  ) =>
    runGameCreation(
      Effect.flatMap(savedGameSetup, (setup) =>
        startRun(
          { ...setup, difficulty, isChallengeRun: false },
          { ...puzzle, sudokuString },
          entryString,
        ),
      ),
    );

  const create = (setup: GameSetupInterface) =>
    runGameCreation(startForgedGame({ ...setup, dailyDayNumber: 0 }));

  const createFromSettings = () =>
    runGameCreation(Effect.flatMap(savedGameSetup, (setup) => startForgedGame(setup)));

  const createDaily = (maxMistakes: number) =>
    runGameCreation(
      Effect.flatMap(dailyGame, ({ seed, ...setup }) =>
        startForgedGame({ ...setup, maxMistakes }, seed),
      ),
    );

  return {
    create,
    createDaily,
    createFromImport,
    createFromSettings,
    createFromState,
    engine,
    isCreatingGame,
    openStoredGame: (storedRun: CurrentRunType) => setEngine(gameCreateEngine(storedRun)),
  };
};
