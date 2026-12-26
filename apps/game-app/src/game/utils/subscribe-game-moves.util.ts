import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';
import { CurrentRunService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as FiberSet from 'effect/FiberSet';
import * as Haptics from 'expo-haptics';

import { isDefined } from '@rnw-community/shared';

import { appRuntime } from '../../@generic/runtime/app.runtime';
import { logErrorCause } from '../../@generic/utils/log-error-cause.util';
import { classifyTimelineMove } from '../../challenge/utils/classify-timeline-move.util';

import { gameGetFieldStatePayload } from './game-get-field-state-payload.util';

import type { FieldRef } from '../components/field/field';
import type { GameEventStateInterface } from '../interface/game-event-state.interface';
import type { FieldEngine } from '@suuudokuuu/field-core';
import type { CellInterface } from '@suuudokuuu/generator';
import type { RefObject } from 'react';

const classifyMove = Effect.fn('subscribeGameMoves.classifyMove')(function* (sudokuString: string, cell: CellInterface) {
    const cellIndex = cell.y * defaultSudokuConfig.fieldSize + cell.x;
    const preMoveString = `${sudokuString.slice(0, cellIndex)}.${sudokuString.slice(cellIndex + 1)}`;
    const currentRunService = yield* CurrentRunService;
    yield* currentRunService.classifyMove({
        cell,
        technique: classifyTimelineMove(Sudoku.fromString(preMoveString), cell)
    });
});

export const subscribeGameMoves = (
    engine: FieldEngine,
    fieldRef: RefObject<FieldRef | null>,
    eventStateRef: RefObject<GameEventStateInterface>,
    pendingClassifications: FiberSet.FiberSet<unknown, never>
) =>
    engine.on('moveApplied', move => {
        appRuntime.runFork(
            Effect.flatMap(CurrentRunService, currentRunService =>
                currentRunService.save({
                    ...gameGetFieldStatePayload(engine),
                    correctCell: move.cell,
                    scoredCells: move.scoredCells,
                    ...(isDefined(move.hintTechnique) && { hintTechnique: move.hintTechnique })
                })
            ).pipe(Effect.tapCause(logErrorCause))
        );
        eventStateRef.current.haptics[0](Haptics.NotificationFeedbackType.Success);
        fieldRef.current?.triggerCellSuccess(move.cell);
        fieldRef.current?.triggerAnimation(move.scoredCells);
        if (isDefined(move.hintTechnique)) {
            return;
        }
        const classification = classifyMove(engine.Sudoku.toString(), move.cell);
        FiberSet.addUnsafe(
            pendingClassifications,
            appRuntime.runFork(
                Effect.gen(function* () {
                    yield* Effect.yieldNow;
                    yield* classification;
                }).pipe(Effect.tapCause(logErrorCause))
            )
        );
    });
