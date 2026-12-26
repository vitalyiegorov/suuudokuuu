import { useLingui } from '@lingui/react/macro';
import * as Effect from 'effect/Effect';
import * as FiberSet from 'effect/FiberSet';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { use, useEffect, useRef } from 'react';

import { isNotEmptyString } from '@rnw-community/shared';

import { useVibration } from '../../../../@generic/hooks/use-vibration.hook';
import { appRuntime } from '../../../../@generic/runtime/app.runtime';
import { WinConfettiContext } from '../../../../confetti/context/win-confetti.context';
import { GameContext } from '../../../../game/context/game.context';
import { useCurrentRun } from '../../../../game/query/use-current-run.query';
import { useElapsedTime } from '../../../../game/query/use-elapsed-time.query';
import { subscribeGameMoves } from '../../../../game/utils/subscribe-game-moves.util';
import { subscribeGameResults } from '../../../../game/utils/subscribe-game-results.util';

import type { FieldRef } from '../../../../game/components/field/field';
import type { GameEventStateInterface } from '../../../../game/interface/game-event-state.interface';
import type { FieldEngine } from '@suuudokuuu/field-core';
import type { RefObject } from 'react';

const subscribeEngine = Effect.fn('useGameEngineEvents.subscribeEngine')(function* (
    engine: FieldEngine,
    fieldRef: RefObject<FieldRef | null>,
    eventStateRef: RefObject<GameEventStateInterface>
) {
    const pendingClassifications = yield* FiberSet.make<unknown, never>();
    const unsubscribeMoves = subscribeGameMoves(engine, pendingClassifications);
    const unsubscribeFeedback = engine.on('moveApplied', move => {
        eventStateRef.current.haptics[0](Haptics.NotificationFeedbackType.Success);
        fieldRef.current?.triggerCellSuccess(move.cell);
        fieldRef.current?.triggerAnimation(move.scoredCells);
    });
    const unsubscribeResults = subscribeGameResults(engine, eventStateRef, pendingClassifications);
    yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
            unsubscribeMoves();
            unsubscribeFeedback();
            unsubscribeResults();
        }).pipe(Effect.andThen(FiberSet.awaitEmpty(pendingClassifications)))
    );

    return yield* Effect.never;
}, Effect.scoped);

export const useGameEngineEvents = (fieldRef: RefObject<FieldRef | null>): void => {
    const router = useRouter();
    const { t } = useLingui();
    const { engine } = use(GameContext);
    const startWinConfetti = use(WinConfettiContext);
    const haptics = useVibration();
    const { challengeState, challengeTime, maxMistakes } = useCurrentRun();
    const elapsedTime = useElapsedTime();
    const hasRival = isNotEmptyString(challengeState);
    const eventStateRef = useRef<GameEventStateInterface>({
        challengeTime,
        elapsedTime,
        hasRival,
        haptics,
        maxMistakes,
        router,
        startWinConfetti,
        t
    });
    useEffect(() => {
        eventStateRef.current = { challengeTime, elapsedTime, hasRival, haptics, maxMistakes, router, startWinConfetti, t };
    }, [challengeTime, elapsedTime, hasRival, haptics, maxMistakes, router, startWinConfetti, t]);
    useEffect(() => {
        const subscriptionFiber = appRuntime.runFork(subscribeEngine(engine, fieldRef, eventStateRef));

        return () => subscriptionFiber.interruptUnsafe();
    }, [engine, fieldRef]);
};
