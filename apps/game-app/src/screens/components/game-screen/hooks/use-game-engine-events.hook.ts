import { msg } from '@lingui/core/macro';
import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';
import { CurrentRunService, StoreReviewService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as FiberSet from 'effect/FiberSet';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { ImpactFeedbackStyle } from 'expo-haptics';
import * as StoreReview from 'expo-store-review';
import { useEffect, useRef } from 'react';
import { AccessibilityInfo } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { logErrorCause } from '../../../../@generic/util/log-error-cause.util.ts';
import { ChallengeLossReasonEnum } from '../../../../challenge/enum/challenge-loss-reason.enum.ts';
import { classifyTimelineMove } from '../../../../challenge/util/classify-timeline-move.util.ts';
import { finishGameOnce } from '../../../../game/util/finish-game-once.util.ts';
import { gameGetFieldStatePayload } from '../../../../game/util/game-get-field-state-payload.util.ts';
import { appRuntime } from '../../../../storage/runtime/app.runtime.ts';

import type { FieldRefInterface } from '../../../../game/interface/field-ref.interface.ts';
import type { GameEventStateInterface } from '../../../../game/interface/game-event-state.interface.ts';
import type { FieldEngine } from '@suuudokuuu/field-core';
import type { CellInterface } from '@suuudokuuu/generator';
import type { RefObject } from 'react';

const requestStoreReview = Effect.gen(function* () {
    if (Constants.expoConfig?.extra?.['isE2E'] === true || !(yield* Effect.promise(() => StoreReview.isAvailableAsync()))) {
        return;
    }
    const storeReviewService = yield* StoreReviewService;
    if (yield* storeReviewService.claimAfterWin(Constants.expoConfig?.version ?? '')) {
        yield* Effect.promise(() => StoreReview.requestReview());
    }
}).pipe(Effect.tapCause(logErrorCause), Effect.ignoreCause);

const classifyMove = Effect.fn('useGameEngineEvents.classifyMove')(function* (sudokuString: string, cell: CellInterface) {
    const cellIndex = cell.y * defaultSudokuConfig.fieldSize + cell.x;
    const preMoveString = `${sudokuString.slice(0, cellIndex)}.${sudokuString.slice(cellIndex + 1)}`;
    const currentRunService = yield* CurrentRunService;
    yield* currentRunService.classifyMove({
        cell,
        technique: classifyTimelineMove(Sudoku.fromString(preMoveString), cell)
    });
});

const subscribeMoves = (engine: FieldEngine, pendingClassifications: FiberSet.FiberSet<unknown, never>) =>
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

const subscribeResults = (
    engine: FieldEngine,
    eventStateRef: RefObject<GameEventStateInterface>,
    pendingClassifications: FiberSet.FiberSet<unknown, never>
) => {
    const unsubscribeMistake = engine.on('mistake', mistake => {
        const { hasRival, haptics, maxMistakes, router, t } = eventStateRef.current;
        appRuntime.runFork(
            Effect.flatMap(CurrentRunService, currentRunService => currentRunService.mistake(mistake.cell)).pipe(
                Effect.tapCause(logErrorCause)
            )
        );
        const mistakeCount = mistake.mistakes;
        if (mistakeCount < maxMistakes) {
            AccessibilityInfo.announceForAccessibility(t(msg`Wrong value. Mistake ${mistakeCount} of ${maxMistakes}.`));
            haptics[0](Haptics.NotificationFeedbackType.Error);

            return;
        }
        AccessibilityInfo.announceForAccessibility(t(msg`Wrong value. Too many mistakes, the run is over.`));
        haptics[1](ImpactFeedbackStyle.Heavy);
        finishGameOnce(
            engine,
            Effect.flatMap(CurrentRunService, currentRunService =>
                currentRunService.finish(false, hasRival, FiberSet.awaitEmpty(pendingClassifications))
            ),
            () =>
                router.replace(hasRival ? { pathname: '/challenge-lost', params: { reason: ChallengeLossReasonEnum.Mistakes } } : '/loser')
        );
    });
    const unsubscribeCompleted = engine.on('completed', () => {
        const { challengeTime, elapsedTime, hasRival, haptics, router, startWinConfetti, t } = eventStateRef.current;
        AccessibilityInfo.announceForAccessibility(t(msg`Puzzle solved.`));
        haptics[1](ImpactFeedbackStyle.Heavy);
        const wonChallenge = hasRival && elapsedTime < challengeTime;
        const isCelebrationWin = !hasRival || wonChallenge;
        if (isCelebrationWin) {
            startWinConfetti();
        }
        finishGameOnce(
            engine,
            Effect.flatMap(CurrentRunService, currentRunService =>
                currentRunService.finish(true, wonChallenge, FiberSet.awaitEmpty(pendingClassifications))
            ).pipe(Effect.andThen(isCelebrationWin ? requestStoreReview : Effect.void)),
            () => {
                if (!hasRival) {
                    router.replace('/winner');
                } else if (wonChallenge) {
                    router.replace('/challenge-won');
                } else {
                    router.replace({ pathname: '/challenge-lost', params: { reason: ChallengeLossReasonEnum.Time } });
                }
            }
        );
    });

    return () => {
        unsubscribeMistake();
        unsubscribeCompleted();
    };
};

const subscribeEngine = Effect.fn('useGameEngineEvents.subscribeEngine')(function* (
    engine: FieldEngine,
    fieldRef: RefObject<FieldRefInterface | null>,
    eventStateRef: RefObject<GameEventStateInterface>
) {
    const pendingClassifications = yield* FiberSet.make<unknown, never>();
    const unsubscribeMoves = subscribeMoves(engine, pendingClassifications);
    const unsubscribeFeedback = engine.on('moveApplied', move => {
        eventStateRef.current.haptics[0](Haptics.NotificationFeedbackType.Success);
        fieldRef.current?.triggerCellSuccess(move.cell);
        fieldRef.current?.triggerAnimation(move.scoredCells);
    });
    const unsubscribeResults = subscribeResults(engine, eventStateRef, pendingClassifications);
    yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
            unsubscribeMoves();
            unsubscribeFeedback();
            unsubscribeResults();
        }).pipe(Effect.andThen(FiberSet.awaitEmpty(pendingClassifications)))
    );

    return yield* Effect.never;
}, Effect.scoped);

export const useGameEngineEvents = (
    engine: FieldEngine,
    fieldRef: RefObject<FieldRefInterface | null>,
    eventState: GameEventStateInterface
): void => {
    const eventStateRef = useRef(eventState);
    useEffect(() => {
        eventStateRef.current = eventState;
    }, [eventState]);
    useEffect(() => {
        const subscriptionFiber = appRuntime.runFork(subscribeEngine(engine, fieldRef, eventStateRef));

        return () => subscriptionFiber.interruptUnsafe();
    }, [engine, fieldRef]);
};
