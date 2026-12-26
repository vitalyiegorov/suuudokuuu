import { useLingui } from '@lingui/react/macro';
import { type Ref, memo, use, useImperativeHandle, useState, useSyncExternalStore } from 'react';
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

import { animationDurationConstant } from '../../../@generic/constant/animation-duration.constant.ts';
import { useReduceMotion } from '../../../preference/hook/use-reduce-motion.hook.ts';
import { GameContext } from '../../context/game.context.tsx';
import { gameGetCellAccessibilityLabel } from '../../utils/game-get-cell-accessibility-label.util.ts';
import { gameGetCellGap } from '../../utils/game-get-cell-gap.util.ts';
import { gameGetCellHitSlop } from '../../utils/game-get-cell-hit-slop.util.ts';
import { FieldCellSuccessOutline } from '../field-cell-success-outline/field-cell-success-outline.tsx';
import { FieldCellSuccessRing } from '../field-cell-success-ring/field-cell-success-ring.tsx';
import { FieldCellSurface } from '../field-cell-surface/field-cell-surface.tsx';

import type { CellInterface } from '@suuudokuuu/generator';

const ReanimatedPressable = createAnimatedComponent(Pressable);

const instantAnimationConfig = { duration: 0 };
const successAnimationConfig = { duration: 3 * animationDurationConstant, easing: Easing.out(Easing.cubic) };
const successHoldConfig = { duration: 3 * animationDurationConstant };
const SUCCESS_POP_PEAK = 1.25;
const SUCCESS_POP_INPUT = [0, 0.5, 1];
const SUCCESS_POP_OUTPUT = [1, SUCCESS_POP_PEAK, 1];

export interface FieldCellRef {
    triggerSuccess: OnEventFn<void>;
}

interface Props {
    readonly cellMargin: number;
    readonly cellSize: number;
    readonly comboAnimationGeneration: number;
    readonly onSelect: OnEventFn<CellInterface | undefined>;
    readonly position: Pick<CellInterface, 'x' | 'y'>;
    readonly ref: Ref<FieldCellRef>;
}

export const FieldCell = memo(function FieldCell(props: Props) {
    const { cellMargin, cellSize, comboAnimationGeneration, onSelect, position, ref } = props;
    const { x, y } = position;

    const { i18n } = useLingui();
    const { engine } = use(GameContext);

    const content = useSyncExternalStore(engine.subscribe, () => engine.getSnapshot().cellStates[y]?.[x]?.content);
    const isMotionReduced = useReduceMotion();

    const [isSuccessPulsing, setIsSuccessPulsing] = useState(false);

    const successAnimation = useSharedValue(0);

    const raisedCellStyle = useAnimatedStyle(() => ({ zIndex: successAnimation.value > 0 ? 2 : 0 }));
    const digitPopStyle = useAnimatedStyle(() => ({
        transform: [{ scale: isMotionReduced ? 1 : interpolate(successAnimation.value, SUCCESS_POP_INPUT, SUCCESS_POP_OUTPUT) }]
    }));

    useImperativeHandle(ref, () => ({
        triggerSuccess: () => {
            setIsSuccessPulsing(true);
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
        }
    }));

    if (!isDefined(content)) {
        return null;
    }

    const handlePress = () => {
        // oxlint-disable-next-line no-undefined
        onSelect(content.isActive ? undefined : content.cell);
    };

    const cellStyles = [{ height: cellSize, width: cellSize, ...gameGetCellGap(position, cellMargin) }, raisedCellStyle];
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
            <FieldCellSurface
                cellMargin={cellMargin}
                cellSize={cellSize}
                comboAnimationGeneration={comboAnimationGeneration}
                digitPopStyle={digitPopStyle}
                position={position}
            >
                {isSuccessPulsing ? successMarker : null}
            </FieldCellSurface>
        </ReanimatedPressable>
    );
});
