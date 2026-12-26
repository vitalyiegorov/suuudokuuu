import { SpacingConstant } from '@suuudokuuu/theme';
import { useEffect, useState } from 'react';
import { useCompetingGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import { useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useReduceMotion } from '../../../../../preference/hook/use-reduce-motion.hook.ts';
import { DifficultyComplexitySliderProgressAnimationDurationMs } from '../../constant/difficulty-complexity-slider.constant.ts';

import type { LayoutChangeEvent } from 'react-native';

interface Parameters {
    readonly difficultyStopFraction: number;
    readonly isRightToLeft: boolean;
    readonly maxDifficultyIndex: number;
    readonly onCommitDifficultyIndex: (difficultyIndex: number) => void;
    readonly optionCount: number;
}

const RailGestureActiveOffsetX = 10;
const RailGestureFailOffsetY = 12;
const RailTapMaxDuration = 250;
const RailGestureHitSlop = SpacingConstant.sm;
const RailInstantAnimationDurationMs = 0;

export const useDifficultyComplexityRailGesture = (parameters: Parameters) => {
    const { difficultyStopFraction, isRightToLeft, maxDifficultyIndex, onCommitDifficultyIndex, optionCount } = parameters;
    const isMotionReduced = useReduceMotion();
    const [railWidth, setRailWidth] = useState(0);
    const difficultyProgressValue = useSharedValue(difficultyStopFraction);
    const progressAnimationDurationMs = isMotionReduced
        ? RailInstantAnimationDurationMs
        : DifficultyComplexitySliderProgressAnimationDurationMs;

    useEffect(() => {
        difficultyProgressValue.set(withTiming(difficultyStopFraction, { duration: progressAnimationDurationMs }));
    }, [difficultyStopFraction, progressAnimationDurationMs, difficultyProgressValue]);

    const handleRailLayout = (event: LayoutChangeEvent) => {
        setRailWidth(event.nativeEvent.layout.width);
    };

    const getClampedPositionFraction = (positionX: number): number => {
        'worklet';

        if (railWidth <= 0) {
            return 0;
        }

        const positionFraction = Math.min(Math.max(positionX, 0), railWidth) / railWidth;

        return isRightToLeft ? 1 - positionFraction : positionFraction;
    };

    const getDifficultyIndexFromFraction = (positionFraction: number): number => {
        'worklet';

        const rawDifficultyIndex = Math.floor(positionFraction * optionCount);

        return Math.min(Math.max(rawDifficultyIndex, 0), maxDifficultyIndex);
    };

    const updateDifficultyProgressWhileDragging = (positionX: number) => {
        'worklet';

        const positionFraction = getClampedPositionFraction(positionX);

        difficultyProgressValue.set(positionFraction);
        scheduleOnRN(onCommitDifficultyIndex, getDifficultyIndexFromFraction(positionFraction));
    };

    const settleDifficultyProgressFromPosition = (positionX: number) => {
        'worklet';

        const nextDifficultyIndex = getDifficultyIndexFromFraction(getClampedPositionFraction(positionX));

        difficultyProgressValue.set(withTiming((nextDifficultyIndex + 0.5) / optionCount, { duration: progressAnimationDurationMs }));
        scheduleOnRN(onCommitDifficultyIndex, nextDifficultyIndex);
    };

    const railTapGesture = useTapGesture({
        hitSlop: { bottom: RailGestureHitSlop, top: RailGestureHitSlop },
        maxDistance: RailGestureActiveOffsetX,
        maxDuration: RailTapMaxDuration,
        onDeactivate: event => {
            if (!event.canceled) {
                settleDifficultyProgressFromPosition(event.x);
            }
        }
    });
    const railPanGesture = usePanGesture({
        activeOffsetX: [-RailGestureActiveOffsetX, RailGestureActiveOffsetX],
        failOffsetY: [-RailGestureFailOffsetY, RailGestureFailOffsetY],
        hitSlop: { bottom: RailGestureHitSlop, top: RailGestureHitSlop },
        onDeactivate: event => {
            if (!event.canceled) {
                settleDifficultyProgressFromPosition(event.x);
            }
        },
        onUpdate: event => {
            updateDifficultyProgressWhileDragging(event.x);
        }
    });
    const railGesture = useCompetingGestures(railTapGesture, railPanGesture);

    return { difficultyProgressValue, handleRailLayout, railGesture, railWidth };
};
