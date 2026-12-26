import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { getConfettiAverageFrameDuration, isConfettiFrameBudgetExceeded } from '../../utils/confetti-frame-budget.util.ts';
import { createConfettiBurst } from '../../utils/create-confetti-burst.util.ts';
import { drawConfettiFrame } from '../../utils/draw-confetti-frame.util.web.ts';
import { getConfettiParticleAmount } from '../../utils/get-confetti-particle-amount.util.ts';
import { observeConfettiCanvasSize } from '../../utils/observe-confetti-canvas-size.util.web.ts';

import { ConfettiBurstSelectors } from './confetti-burst.selectors.ts';
import { ConfettiBurstStyles as styles } from './confetti-burst.styles.ts';

const canvasElementStyle = { display: 'block', height: '100%', width: '100%' } as const;

export const ConfettiBurst = () => {
    const { height: screenHeight, width: screenWidth } = useWindowDimensions();

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [particles] = useState(() =>
        createConfettiBurst(screenWidth, screenHeight, getConfettiParticleAmount(screenWidth, screenHeight))
    );

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d') ?? null;

        if (!isDefined(canvas) || !isDefined(context)) {
            return emptyFn;
        }

        const startTime = performance.now();
        const animationFrame = { id: 0 };
        let previousTime = startTime;
        let averageFrameDuration = 0;
        let visibleParticles = particles;

        const renderFrame = (frameTime: number) => {
            animationFrame.id = requestAnimationFrame(renderFrame);

            if (document.hidden) {
                previousTime = frameTime;

                return;
            }

            averageFrameDuration = getConfettiAverageFrameDuration(averageFrameDuration, frameTime - previousTime);
            previousTime = frameTime;

            const elapsedMilliseconds = frameTime - startTime;
            const isDegraded = visibleParticles !== particles;

            if (!isDegraded && isConfettiFrameBudgetExceeded(elapsedMilliseconds, averageFrameDuration)) {
                visibleParticles = particles.slice(0, Math.round(particles.length / 2));
            }

            drawConfettiFrame(context, visibleParticles, elapsedMilliseconds / 1000);
        };

        const resizeObserver = observeConfettiCanvasSize(canvas, context);

        animationFrame.id = requestAnimationFrame(renderFrame);

        return () => {
            resizeObserver.disconnect();
            cancelAnimationFrame(animationFrame.id);
        };
    }, [particles]);

    const overlayStyle = [StyleSheet.absoluteFill, styles.overlay];

    return (
        <View accessible={false} aria-hidden style={overlayStyle} testID={ConfettiBurstSelectors.Root}>
            <canvas ref={canvasRef} style={canvasElementStyle} />
        </View>
    );
};
