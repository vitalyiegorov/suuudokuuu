import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { winConfettiPaletteConstant } from '../constant/win-confetti-palette.constant.ts';
import { ConfettiBurstSelectorsEnum } from '../enum/confetti-burst-selectors.enum.ts';
import { ConfettiBurstStyles as styles } from '../style/confetti-burst.style.ts';
import { createConfettiBurst } from '../util/create-confetti-burst.util.ts';
import { getConfettiAverageFrameDuration } from '../util/get-confetti-average-frame-duration.util.ts';
import { getConfettiParticleAmount } from '../util/get-confetti-particle-amount.util.ts';
import { getConfettiPieceFrame } from '../util/get-confetti-piece-frame.util.ts';
import { isConfettiFrameBudgetExceeded } from '../util/is-confetti-frame-budget-exceeded.util.ts';

import type { ConfettiParticleInterface } from '../interface/confetti-particle.interface.ts';

const canvasElementStyle = { display: 'block', height: '100%', width: '100%' } as const;

const drawConfettiFrame = (
    context: CanvasRenderingContext2D,
    particles: readonly ConfettiParticleInterface[],
    elapsedSeconds: number
): void => {
    const { height, width } = context.canvas;

    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, width, height);
    context.restore();

    for (const particle of particles) {
        const frame = getConfettiPieceFrame(particle, elapsedSeconds);

        if (isDefined(frame)) {
            context.save();
            context.globalAlpha = frame.opacity;
            context.fillStyle = winConfettiPaletteConstant[particle.colorIndex] ?? '';
            context.translate(frame.translateX, frame.translateY);
            context.rotate(frame.rotation);
            context.scale(frame.scaleX, 1);
            context.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
            context.restore();
        }
    }
};

const resizeCanvas = (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D): void => {
    const { height, width } = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio;

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
};

const observeConfettiCanvasSize = (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D): ResizeObserver => {
    const resizeObserver = new ResizeObserver(() => resizeCanvas(canvas, context));

    resizeCanvas(canvas, context);
    resizeObserver.observe(canvas);

    return resizeObserver;
};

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
        <View accessible={false} aria-hidden style={overlayStyle} testID={ConfettiBurstSelectorsEnum.Root}>
            <canvas ref={canvasRef} style={canvasElementStyle} />
        </View>
    );
};
