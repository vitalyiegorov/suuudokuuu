import { useState } from 'react';
import { useCompetingGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';

import { isPositiveNumber } from '@rnw-community/shared';

import { ReplayScrubberThumbSizeConstant } from '../constant/replay-scrubber-thumb-size.constant.ts';

import type { LayoutChangeEvent } from 'react-native';

const replayGetStepFromPosition = (positionX: number, railWidth: number, totalSteps: number): number => {
    if (!isPositiveNumber(railWidth) || !isPositiveNumber(totalSteps)) {
        return 0;
    }

    const clampedPositionX = Math.min(Math.max(positionX, 0), railWidth);

    return Math.round((clampedPositionX / railWidth) * totalSteps);
};

interface Parameters {
    readonly onScrubStep: (step: number) => void;
    readonly totalSteps: number;
}

const ScrubberGestureActiveOffsetX = 10;
const ScrubberGestureFailOffsetY = 12;
const ScrubberTapMaxDurationMs = 250;

export const useReplayScrubberGesture = ({ onScrubStep, totalSteps }: Parameters) => {
    const [railWidth, setRailWidth] = useState(0);

    const handleRailLayout = (event: LayoutChangeEvent) => {
        setRailWidth(event.nativeEvent.layout.width);
    };

    const scrubToPosition = (positionX: number) => {
        onScrubStep(replayGetStepFromPosition(positionX - ReplayScrubberThumbSizeConstant / 2, railWidth, totalSteps));
    };

    const scrubberTapGesture = useTapGesture({
        maxDistance: ScrubberGestureActiveOffsetX,
        maxDuration: ScrubberTapMaxDurationMs,
        onDeactivate: event => {
            if (!event.canceled) {
                scrubToPosition(event.x);
            }
        },
        runOnJS: true
    });
    const scrubberPanGesture = usePanGesture({
        activeOffsetX: [-ScrubberGestureActiveOffsetX, ScrubberGestureActiveOffsetX],
        failOffsetY: [-ScrubberGestureFailOffsetY, ScrubberGestureFailOffsetY],
        onDeactivate: event => {
            if (!event.canceled) {
                scrubToPosition(event.x);
            }
        },
        onUpdate: event => {
            scrubToPosition(event.x);
        },
        runOnJS: true
    });
    const scrubberGesture = useCompetingGestures(scrubberTapGesture, scrubberPanGesture);

    return { handleRailLayout, scrubberGesture };
};
