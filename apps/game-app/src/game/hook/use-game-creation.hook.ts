import { FieldEngine } from '@suuudokuuu/field-core';
import { defaultSudokuConfig, getFieldCell } from '@suuudokuuu/generator';
import { CurrentRunService, SettingsService } from '@suuudokuuu/progress';
import {
    getDailyDateString,
    getDailyDayNumber,
    getDailyDifficulty,
    getDailyPuzzleSeed,
    getMatchingEntryCellIndexes,
    isImportedPuzzleCompleted
} from '@suuudokuuu/puzzle-forge';
import * as Clock from 'effect/Clock';
import * as Effect from 'effect/Effect';
import * as AtomRegistry from 'effect/reactivity/AtomRegistry';

import { isDefined } from '@rnw-community/shared';

import { PuzzleGenerationService } from '../../puzzle/service/puzzle-generation.service.ts';
import { appAtomRegistry } from '../../storage/constant/app-atom-registry.constant.ts';
import { currentRunAtom } from '../store/current-run-atom.store.ts';
import { gameCreateEngine } from '../util/game-create-engine.util.ts';
import { gameGetFieldStatePayload } from '../util/game-get-field-state-payload.util.ts';

import { useGameCreationRunner } from './use-game-creation-runner.hook.ts';
import { useGameEngineState } from './use-game-engine-state.hook.ts';

import type { GameContextValueInterface } from '../interface/game-context-value.interface.ts';
import type { GameSetupInterface } from '../interface/game-setup.interface.ts';
import type { CurrentRunType } from '@suuudokuuu/progress';
import type { SerializedPuzzleInterface } from '@suuudokuuu/puzzle-forge';

type GameRunSetupType = Pick<CurrentRunType, 'dailyDayNumber' | 'difficulty' | 'isChallengeRun' | 'maxMistakes'>;

const replayEntries = Effect.fn('replayEntries')(function* (
    nextEngine: FieldEngine,
    entryString: string,
    matchingEntryCellIndexes: readonly number[]
) {
    const currentRunService = yield* CurrentRunService;

    for (const index of matchingEntryCellIndexes) {
        const move = nextEngine.placeValue(
            getFieldCell(nextEngine.Sudoku.Field, {
                x: index % defaultSudokuConfig.fieldSize,
                y: Math.floor(index / defaultSudokuConfig.fieldSize)
            }),
            Number(entryString[index])
        );

        if (isDefined(move)) {
            yield* currentRunService.save({
                ...gameGetFieldStatePayload(nextEngine),
                correctCell: move.cell,
                scoredCells: move.scoredCells
            });
        }
    }
});

const startRunEffect = (
    setup: GameRunSetupType,
    { sudokuString, solutionString, rating, isRatingCeiling }: SerializedPuzzleInterface,
    entryString?: string
) => {
    const matchingEntryCellIndexes =
        isDefined(entryString) && !isImportedPuzzleCompleted(sudokuString, entryString, solutionString)
            ? getMatchingEntryCellIndexes(entryString, solutionString)
            : [];

    return (nextEngine: FieldEngine) =>
        Effect.flatMap(CurrentRunService, service => service.start({ ...setup, sudokuString, rating, isRatingCeiling })).pipe(
            Effect.andThen(
                isDefined(entryString) && matchingEntryCellIndexes.length > 0
                    ? replayEntries(nextEngine, entryString, matchingEntryCellIndexes)
                    : Effect.void
            ),
            Effect.map(() => (matchingEntryCellIndexes.length > 0 ? gameCreateEngine(nextEngine.serialize()) : nextEngine))
        );
};

const savedGameSetup = Effect.map(
    Effect.flatMap(SettingsService, settingsService => settingsService.get),
    ({ lastGameChallengeMode, lastGameDifficulty, lastGameMaxMistakes }) => ({
        dailyDayNumber: 0,
        difficulty: lastGameDifficulty,
        isChallengeRun: lastGameChallengeMode,
        maxMistakes: lastGameMaxMistakes
    })
);

const dailyGame = Effect.map(Clock.currentTimeMillis, milliseconds => {
    const dateString = getDailyDateString(milliseconds);

    return {
        dailyDayNumber: getDailyDayNumber(dateString),
        difficulty: getDailyDifficulty(dateString),
        isChallengeRun: false,
        seed: getDailyPuzzleSeed(dateString)
    };
});

export const useGameCreation = () => {
    const { isCreatingGame, router, runGameCreation, handleInvalidGame } = useGameCreationRunner();
    const [engine, setEngine] = useGameEngineState(handleInvalidGame);

    const enterRun = <E>(
        createEngine: () => FieldEngine,
        command: (nextEngine: FieldEngine) => Effect.Effect<FieldEngine, E, CurrentRunService>
    ) =>
        Effect.sync(createEngine).pipe(
            Effect.flatMap(command),
            Effect.tap(nextEngine => Effect.sync(() => setEngine(nextEngine))),
            Effect.tap(() => AtomRegistry.getResult(appAtomRegistry, currentRunAtom, { suspendOnWaiting: true })),
            Effect.flatMap(() => Effect.sync(() => router.dismissTo('/game')))
        );

    const createFromState = (newState: CurrentRunType) =>
        runGameCreation(
            enterRun(
                () => gameCreateEngine(newState),
                nextEngine => Effect.flatMap(CurrentRunService, service => service.load(newState)).pipe(Effect.as(nextEngine))
            )
        );

    const startRun = (setup: GameRunSetupType, puzzle: SerializedPuzzleInterface, entryString?: string) =>
        enterRun(
            () =>
                new FieldEngine({
                    sudokuString: puzzle.sudokuString,
                    solutionString: puzzle.solutionString,
                    difficulty: setup.difficulty
                }),
            startRunEffect(setup, puzzle, entryString)
        );

    const startForgedGame = (setup: GameRunSetupType, seed?: number) =>
        Effect.flatMap(PuzzleGenerationService, service => service.generate(setup.difficulty, seed)).pipe(
            Effect.flatMap(puzzle => startRun(setup, puzzle))
        );

    const createFromImport: GameContextValueInterface['createFromImport'] = (sudokuString, { difficulty, ...puzzle }, entryString) =>
        runGameCreation(
            Effect.flatMap(savedGameSetup, setup =>
                startRun({ ...setup, difficulty, isChallengeRun: false }, { ...puzzle, sudokuString }, entryString)
            )
        );

    const create = ({ difficulty, isChallengeRun, maxMistakes }: GameSetupInterface) =>
        runGameCreation(startForgedGame({ difficulty, isChallengeRun, maxMistakes, dailyDayNumber: 0 }));

    const createFromSettings = () => runGameCreation(Effect.flatMap(savedGameSetup, setup => startForgedGame(setup)));

    const createDaily = (maxMistakes: number) =>
        runGameCreation(Effect.flatMap(dailyGame, ({ seed, ...setup }) => startForgedGame({ ...setup, maxMistakes }, seed)));

    return { create, createDaily, createFromImport, createFromSettings, createFromState, engine, isCreatingGame };
};
