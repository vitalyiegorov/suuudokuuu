import { useEffect, useRef, useState } from 'react';

import { isDefined } from '@rnw-community/shared';

import { useReduceMotion } from '../../../preference/hook/use-reduce-motion.hook.ts';
import { winConfettiCelebrationDurationConstant } from '../../constants/win-confetti.constant.ts';
import { WinConfettiContext } from '../../context/win-confetti.context.ts';
import { ConfettiBurst } from '../confetti-burst/confetti-burst.tsx';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const WinConfettiProvider = ({ children }: Props) => {
    const isReducedMotion = useReduceMotion();

    const [isCelebrating, setIsCelebrating] = useState(false);

    const celebrationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleCelebrationStart = () => {
        if (isDefined(celebrationTimeoutRef.current)) {
            clearTimeout(celebrationTimeoutRef.current);
        }

        setIsCelebrating(true);

        celebrationTimeoutRef.current = setTimeout(() => setIsCelebrating(false), winConfettiCelebrationDurationConstant * 1000);
    };

    useEffect(
        () => () => {
            if (isDefined(celebrationTimeoutRef.current)) {
                clearTimeout(celebrationTimeoutRef.current);
            }
        },
        []
    );

    const shouldRenderConfetti = isCelebrating && !isReducedMotion;
    const confettiOverlay = shouldRenderConfetti ? <ConfettiBurst /> : null;

    return (
        <WinConfettiContext value={handleCelebrationStart}>
            {children}
            {confettiOverlay}
        </WinConfettiContext>
    );
};
