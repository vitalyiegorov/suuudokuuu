import { FieldEngine } from '@suuudokuuu/field-core';
import { defaultSudokuConfig, getFieldCell } from '@suuudokuuu/generator';
import { CurrentRunService, SettingsService } from '@suuudokuuu/progress';
import {
    getMatchingEntryCellIndexes,
    isImportedPuzzleCompleted,
    getDailyDateString,
    getDailyDayNumber,
    getDailyDifficulty,
    getDailyPuzzleSeed
} from '@suuudokuuu/puzzle-forge';
import * as Clock from 'effect/Clock';
import * as Effect from 'effect/Effect';
import * as AtomRegistry from 'effect/reactivity/AtomRegistry';

import { isDefined } from '@rnw-community/shared';

import { appAtomRegistry } from '../../@generic/constants/app-atom-registry.constant';
import { currentRunAtom } from '../query/use-current-run.query';
import { PuzzleGenerationService } from '../service/puzzle-generation.service';
import { gameCreateEngine } from '../utils/game-create-engine.util';
import { gameGetFieldStatePayload } from '../utils/game-get-field-state-payload.util';

import { useGameCreationRunner } from './use-game-creation-runner.hook';
import { useGameEngineState } from './use-game-engine-state.hook';

import type { GameContextValueInterface } from '../interface/game-context-value.interface';
import type { GameSetupInterface } from '../interface/game-setup.interface';
import type { CurrentRunType } from '@suuudokuuu/progress';
import type { SerializedPuzzleInterface } from '@suuudokuuu/puzzle-forge';

const replayEntries = (
    currentRunService: CurrentRunService['Service'],
    nextEngine: FieldEngine,
    entryString: string,
    matchingEntryCellIndexes: readonly number[]
) =>
    Effect.forEach(
        matchingEntryCellIndexes,
        index =>
            Effect.sync(() =>
                nextEngine.placeValue(
                    getFieldCell(nextEngine.Sudoku.Field, {
                        x: index % defaultSudokuConfig.fieldSize,
                        y: Math.floor(index / defaultSudokuConfig.fieldSize)
                    }),
                    Number(entryString[index])
                )
            ).pipe(
                Effect.flatMap(move =>
                    isDefined(move)
                        ? currentRunService.save({
                              ...gameGetFieldStatePayload(nextEngine),
                              correctCell: move.cell,
                              scoredCells: move.scoredCells
                          })
                        : Effect.void
                )
            ),
        { concurrency: 1, discard: true }
    );

const savedGameSetup = Effect.map(
    Effect.flatMap(SettingsService, settingsService => settingsService.get),
    ({ lastGameChallengeMode, lastGameDifficulty, lastGameMaxMistakes }) => ({
        dailyDayNumber: 0,
        difficulty: lastGameDifficulty,
        isChallengeRun: lastGameChallengeMode,
        maxMistakes: lastGameMaxMistakes
    })
);

export const useGameCreation = () => {
    const { isCreatingGame, router, runGameCreation, handleInvalidGame } = useGameCreationRunner();
    const [engine, setEngine] = useGameEngineState(handleInvalidGame);

    const enterRun = <E>(
        createEngine: () => FieldEngine,
        command: (currentRunService: CurrentRunService['Service'], nextEngine: FieldEngine) => Effect.Effect<FieldEngine, E>
    ) =>
        Effect.sync(createEngine).pipe(
            Effect.flatMap(nextEngine => Effect.flatMap(CurrentRunService, service => command(service, nextEngine))),
            Effect.tap(nextEngine => Effect.sync(() => setEngine(nextEngine))),
            Effect.tap(() => AtomRegistry.getResult(appAtomRegistry, currentRunAtom, { suspendOnWaiting: true })),
            Effect.flatMap(() => Effect.sync(() => router.dismissTo('/game')))
        );

    const createFromState = (newState: CurrentRunType) =>
        runGameCreation(
            enterRun(
                () => gameCreateEngine(newState),
                (currentRunService, nextEngine) => currentRunService.load(newState).pipe(Effect.as(nextEngine))
            )
        );

    const startRun = (
        setup: Pick<CurrentRunType, 'dailyDayNumber' | 'difficulty' | 'isChallengeRun' | 'maxMistakes'>,
        { sudokuString, solutionString, rating, isRatingCeiling }: SerializedPuzzleInterface,
        entryString?: string
    ) => {
        const matchingEntryCellIndexes =
            isDefined(entryString) && !isImportedPuzzleCompleted(sudokuString, entryString, solutionString)
                ? getMatchingEntryCellIndexes(entryString, solutionString)
                : [];

        return enterRun(
            () => new FieldEngine({ sudokuString, solutionString, difficulty: setup.difficulty }),
            (currentRunService, nextEngine) =>
                currentRunService.start({ ...setup, sudokuString, rating, isRatingCeiling }).pipe(
                    Effect.andThen(
                        isDefined(entryString) && matchingEntryCellIndexes.length > 0
                            ? replayEntries(currentRunService, nextEngine, entryString, matchingEntryCellIndexes)
                            : Effect.void
                    ),
                    Effect.map(() => (matchingEntryCellIndexes.length > 0 ? gameCreateEngine(nextEngine.serialize()) : nextEngine))
                )
        );
    };

    const startForgedGame = (
        setup: Pick<CurrentRunType, 'dailyDayNumber' | 'difficulty' | 'isChallengeRun' | 'maxMistakes'>,
        seed?: number
    ) =>
        Effect.flatMap(PuzzleGenerationService, service => service.generate(setup.difficulty, seed)).pipe(
            Effect.flatMap(puzzle => startRun(setup, puzzle))
        );

    const createFromImport: GameContextValueInterface['createFromImport'] = (
        sudokuString,
        { difficulty, ...puzzle },
        maxMistakes,
        entryString
    ) =>
        runGameCreation(
            startRun({ difficulty, maxMistakes, isChallengeRun: false, dailyDayNumber: 0 }, { ...puzzle, sudokuString }, entryString)
        );

    const create = ({ difficulty, isChallengeRun, maxMistakes }: GameSetupInterface) =>
        runGameCreation(startForgedGame({ difficulty, isChallengeRun, maxMistakes, dailyDayNumber: 0 }));

    const createFromSettings = () => runGameCreation(Effect.flatMap(savedGameSetup, setup => startForgedGame(setup)));

    const createDaily = (maxMistakes: number) =>
        runGameCreation(
            Clock.currentTimeMillis.pipe(
                Effect.map(getDailyDateString),
                Effect.flatMap(dateString =>
                    startForgedGame(
                        {
                            difficulty: getDailyDifficulty(dateString),
                            isChallengeRun: false,
                            maxMistakes,
                            dailyDayNumber: getDailyDayNumber(dateString)
                        },
                        getDailyPuzzleSeed(dateString)
                    )
                )
            )
        );

    return { create, createDaily, createFromImport, createFromSettings, createFromState, engine, isCreatingGame };
};
