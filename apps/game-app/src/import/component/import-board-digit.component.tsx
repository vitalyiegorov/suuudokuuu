import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { use } from 'react';
import Animated, { cubicBezier, interpolateColor } from 'react-native-reanimated';

import { animationEaseOutCurveConstant } from '../../@generic/constant/animation-ease-out-curve.constant.ts';
import { useCellFontSize } from '../../game/hook/use-cell-font-size.hook.ts';
import { useReduceMotion } from '../../preference/hook/use-reduce-motion.hook.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ImportBoardCellStyles as styles } from '../style/import-board-cell.style.ts';

import type { CellInterface } from '@suuudokuuu/generator';

const digitEnterDurationMs = 200;
const digitEnterRowDelayMs = 25;
const digitEnterEasing = cubicBezier(...animationEaseOutCurveConstant);
const digitEnterKeyframes = {
    from: { opacity: 0, transform: [{ scale: 0.9 }] },
    to: { opacity: 1, transform: [{ scale: 1 }] }
};
const digitFadeKeyframes = { from: { opacity: 0 }, to: { opacity: 1 } };

const errorForegroundBlend = 0.25;

interface Props {
    readonly accentColor: string;
    readonly cell: CellInterface;
    readonly cellSize: number;
    readonly isConflict: boolean;
    readonly isEntry: boolean;
}

export const ImportBoardDigit = ({ accentColor, cell, cellSize, isConflict, isEntry }: Props) => {
    const { theme } = use(ThemeContext);
    const isMotionReduced = useReduceMotion();
    const fontSize = useCellFontSize(cellSize);

    const errorColor = interpolateColor(errorForegroundBlend, [0, 1], [theme.colors.danger, theme.colors.text.primary]);
    const digitColor = isEntry ? accentColor : theme.colors.text.primary;
    const textStyles = {
        animationDelay: cell.y * digitEnterRowDelayMs,
        animationDuration: digitEnterDurationMs,
        animationFillMode: 'backwards' as const,
        animationName: isMotionReduced ? digitFadeKeyframes : digitEnterKeyframes,
        animationTimingFunction: digitEnterEasing,
        color: isConflict ? errorColor : digitColor,
        fontSize
    };
    const digitStyles = [textStyles, isEntry ? styles.entry : styles.clue];
    const cellText = cell.value === defaultSudokuConfig.blankCellValue ? '' : String(cell.value);

    return (
        <Animated.Text allowFontScaling={false} style={digitStyles}>
            {cellText}
        </Animated.Text>
    );
};
