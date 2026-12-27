import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useFrameCallback, useSharedValue } from 'react-native-reanimated';

import { ConfettiBurstSelectorsEnum } from '../enum/confetti-burst-selectors.enum.ts';
import { ConfettiBurstStyles as styles } from '../style/confetti-burst.style.ts';
import { createConfettiBurst } from '../util/create-confetti-burst.util.ts';
import { getConfettiAverageFrameDuration } from '../util/get-confetti-average-frame-duration.util.ts';
import { getConfettiParticleAmount } from '../util/get-confetti-particle-amount.util.ts';
import { isConfettiFrameBudgetExceeded } from '../util/is-confetti-frame-budget-exceeded.util.ts';

import { ConfettiPiece } from './confetti-piece.component.tsx';

export const ConfettiBurst = () => {
    const { height: screenHeight, width: screenWidth } = useWindowDimensions();

    const [particles] = useState(() =>
        createConfettiBurst(screenWidth, screenHeight, getConfettiParticleAmount(screenWidth, screenHeight))
    );
    const elapsedSeconds = useSharedValue(0);
    const visibleParticleAmount = useSharedValue(particles.length);
    const averageFrameDuration = useSharedValue(0);

    useFrameCallback(({ timeSinceFirstFrame, timeSincePreviousFrame }) => {
        elapsedSeconds.set(timeSinceFirstFrame / 1000);

        if (timeSincePreviousFrame === null) {
            return;
        }

        averageFrameDuration.set(getConfettiAverageFrameDuration(averageFrameDuration.get(), timeSincePreviousFrame));

        const isDegraded = visibleParticleAmount.get() !== particles.length;

        if (!isDegraded && isConfettiFrameBudgetExceeded(timeSinceFirstFrame, averageFrameDuration.get())) {
            visibleParticleAmount.set(Math.round(particles.length / 2));
        }
    });

    const overlayStyle = [StyleSheet.absoluteFill, styles.overlay];

    return (
        <View accessible={false} aria-hidden style={overlayStyle} testID={ConfettiBurstSelectorsEnum.Root}>
            {particles.map((particle, index) => (
                <ConfettiPiece
                    elapsedSeconds={elapsedSeconds}
                    index={index}
                    key={index}
                    particle={particle}
                    visibleParticleAmount={visibleParticleAmount}
                />
            ))}
        </View>
    );
};
