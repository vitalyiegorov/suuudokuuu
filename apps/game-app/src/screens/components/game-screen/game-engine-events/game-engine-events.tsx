import { useLingui } from '@lingui/react/macro';
import { useRouter } from 'expo-router';
import { use } from 'react';

import { isNotEmptyString } from '@rnw-community/shared';

import { WinConfettiContext } from '../../../../confetti/context/win-confetti.context.ts';
import { GameContext } from '../../../../game/context/game.context.tsx';
import { useCurrentRun } from '../../../../game/query/use-current-run.query.ts';
import { useElapsedTime } from '../../../../game/query/use-elapsed-time.query.ts';
import { useVibration } from '../../../../preference/hook/use-vibration.hook.ts';
import { useGameEngineEvents } from '../hooks/use-game-engine-events.hook.ts';

import type { FieldRef } from '../../../../game/components/field/field.tsx';
import type { RefObject } from 'react';

interface Props {
    readonly fieldRef: RefObject<FieldRef | null>;
}

export const GameEngineEvents = ({ fieldRef }: Props) => {
    const router = useRouter();
    const { t } = useLingui();
    const { engine } = use(GameContext);
    const startWinConfetti = use(WinConfettiContext);
    const haptics = useVibration();
    const { challengeState, challengeTime, maxMistakes } = useCurrentRun();
    const elapsedTime = useElapsedTime();

    useGameEngineEvents(engine, fieldRef, {
        challengeTime,
        elapsedTime,
        hasRival: isNotEmptyString(challengeState),
        haptics,
        maxMistakes,
        router,
        startWinConfetti,
        t
    });

    return null;
};
