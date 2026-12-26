import { useLingui } from '@lingui/react/macro';
import { memo, use, useEffect, useState, useSyncExternalStore } from 'react';
import { Pressable } from 'react-native';
import {
    createAnimatedComponent,
    Easing,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withTiming
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { type OnEventFn, isDefined } from '@rnw-community/shared';

import { animationDurationConstant } from '../../../@generic/constants/animation.constant';
import { useReduceMotion } from '../../../@generic/hooks/use-reduce-motion.hook';
import { GameContext } from '../../context/game.context';
import { gameGetCellAccessibilityLabel } from '../../utils/game-get-cell-accessibility-label.util';
import { gameGetCellGap } from '../../utils/game-get-cell-gap.util';
import { gameGetCellHitSlop } from '../../utils/game-get-cell-hit-slop.util';
import { FieldCellSuccessOutline } from '../field-cell-success-outline/field-cell-success-outline';
import { FieldCellSuccessRing } from '../field-cell-success-ring/field-cell-success-ring';
import { FieldCellSurface } from '../field-cell-surface/field-cell-surface';

import type { CellInterface } from '@suuudokuuu/generator';

const ReanimatedPressable = createAnimatedComponent(Pressable);

const instantAnimationConfig = { duration: 0 };
const successAnimationConfig = { duration: 3 * animationDurationConstant, easing: Easing.out(Easing.cubic) };
const successHoldConfig = { duration: 3 * animationDurationConstant };
const SUCCESS_POP_PEAK = 1 + 0.1;
const SUCCESS_POP_DIP = 1 - 0.05;
const SUCCESS_POP_INPUT = [0, 0.5, 0.8, 1];
const SUCCESS_POP_OUTPUT = [1, SUCCESS_POP_PEAK, SUCCESS_POP_DIP, 1];

interface Props {
    readonly cellMargin: number;
    readonly cellSize: number;
    readonly comboAnimationGeneration: number;
    readonly onSelect: OnEventFn<CellInterface | undefined>;
    readonly position: Pick<CellInterface, 'x' | 'y'>;
    readonly successGeneration: number;
}

export const FieldCell = memo(function FieldCell(props: Props) {
    const { cellMargin, cellSize, comboAnimationGeneration, onSelect, position, successGeneration } = props;
    const { x, y } = position;

    const { i18n } = useLingui();
    const { engine } = use(GameContext);

    const content = useSyncExternalStore(engine.subscribe, () => engine.getSnapshot().cellStates[y]?.[x]?.content);
    const isMotionReduced = useReduceMotion();

    const [isSuccessPulsing, setIsSuccessPulsing] = useState(false);
    const [seenSuccessGeneration, setSeenSuccessGeneration] = useState(successGeneration);

    const successAnimation = useSharedValue(0);

    if (successGeneration !== seenSuccessGeneration) {
        setSeenSuccessGeneration(successGeneration);

        if (successGeneration > 0) {
            setIsSuccessPulsing(true);
        }
    }

    const successPopAnimatedStyles = useAnimatedStyle(() => {
        if (!isSuccessPulsing || isMotionReduced) {
            return { transform: [{ scale: 1 }], zIndex: isSuccessPulsing ? 2 : 0 };
        }

        return {
            transform: [{ scale: interpolate(successAnimation.value, SUCCESS_POP_INPUT, SUCCESS_POP_OUTPUT) }],
            zIndex: 2
        };
    });

    useEffect(() => {
        if (successGeneration === 0) {
            return;
        }

        successAnimation.set(
            withSequence(
                withTiming(1, isMotionReduced ? successHoldConfig : successAnimationConfig),
                withTiming(0, instantAnimationConfig, finished => {
                    if (finished === true) {
                        scheduleOnRN(setIsSuccessPulsing, false);
                    }
                })
            )
        );
    }, [successGeneration, isMotionReduced, successAnimation]);

    if (!isDefined(content)) {
        return null;
    }

    const handlePress = () => {
        // oxlint-disable-next-line no-undefined
        onSelect(content.isActive ? undefined : content.cell);
    };

    const cellStyles = [{ height: cellSize, width: cellSize, ...gameGetCellGap(position, cellMargin) }, successPopAnimatedStyles];
    const successMarker = isMotionReduced ? <FieldCellSuccessOutline /> : <FieldCellSuccessRing animation={successAnimation} />;
    const cellAccessibilityState = { selected: content.isActive };

    return (
        <ReanimatedPressable
            accessibilityLabel={i18n._(gameGetCellAccessibilityLabel(content))}
            accessibilityRole="button"
            accessibilityState={cellAccessibilityState}
            hitSlop={gameGetCellHitSlop(position, cellMargin)}
            onPress={handlePress}
            style={cellStyles}
            tabIndex={-1}
            testID={`CellSelectors.Cell.${y}-${x}`}
        >
            <FieldCellSurface cellSize={cellSize} comboAnimationGeneration={comboAnimationGeneration} position={position}>
                {isSuccessPulsing ? successMarker : null}
            </FieldCellSurface>
        </ReanimatedPressable>
    );
});
