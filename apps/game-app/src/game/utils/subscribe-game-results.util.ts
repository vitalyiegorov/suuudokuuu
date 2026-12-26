import { msg } from '@lingui/core/macro';
import { CurrentRunService, StoreReviewService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as FiberSet from 'effect/FiberSet';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { ImpactFeedbackStyle } from 'expo-haptics';
import * as StoreReview from 'expo-store-review';
import { AccessibilityInfo } from 'react-native';

import { appRuntime } from '../../@generic/runtime/app.runtime';
import { logErrorCause } from '../../@generic/utils/log-error-cause.util';
import { ChallengeLossReason } from '../../challenge/enums/challenge-loss-reason.enum';

import { finishGameOnce } from './finish-game-once.util';

import type { GameEventStateInterface } from '../interface/game-event-state.interface';
import type { FieldEngine } from '@suuudokuuu/field-core';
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

export const subscribeGameResults = (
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
            () => router.replace(hasRival ? { pathname: '/challenge-lost', params: { reason: ChallengeLossReason.Mistakes } } : '/loser')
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
                    router.replace({ pathname: '/challenge-lost', params: { reason: ChallengeLossReason.Time } });
                }
            }
        );
    });

    return () => {
        unsubscribeMistake();
        unsubscribeCompleted();
    };
};
