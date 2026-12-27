import { resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import { use } from 'react';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { useReduceMotion } from '../../preference/hook/use-reduce-motion.hook.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DifficultyComplexityPreviewCells } from '../constant/difficulty-complexity-preview-cells.constant.ts';
import { DifficultyComplexitySliderStyles as styles } from '../style/difficulty-complexity-slider.style.ts';

const DifficultyComplexitySliderCellRankMultiplier = 7;
const DifficultyComplexitySliderPreviewActiveCellScale = 1;
const DifficultyComplexitySliderPreviewInactiveCellOpacity = 0.28;
const DifficultyComplexitySliderPreviewInactiveCellScale = 0.58;
const DifficultyComplexitySliderPreviewLayoutAnimationDurationMs = 160;
const DifficultyComplexitySliderPreviewDecoratedCellOpacity = 0.9;
const DifficultyComplexitySliderPreviewTopLeftCellIndex = 0;
const DifficultyComplexitySliderPreviewTopRightCellIndex = 4;
const DifficultyComplexitySliderPreviewStandardMistakeFirstCellIndex = 6;
const DifficultyComplexitySliderPreviewStandardMistakeSecondCellIndex = 13;
const DifficultyComplexitySliderPreviewStandardMistakeThirdCellIndex = 21;
const DifficultyComplexitySliderPreviewRelaxedLeftCellIndex = 10;
const DifficultyComplexitySliderPreviewRelaxedRightCellIndex = 14;
const DifficultyComplexitySliderPreviewBottomLeftCellIndex = 20;
const DifficultyComplexitySliderPreviewBottomRightCellIndex = 24;

const DifficultyComplexitySliderStandardMistakeCells = [
    DifficultyComplexitySliderPreviewStandardMistakeFirstCellIndex,
    DifficultyComplexitySliderPreviewStandardMistakeSecondCellIndex,
    DifficultyComplexitySliderPreviewStandardMistakeThirdCellIndex
] as const;

const DifficultyComplexitySliderRelaxedAccentCells = [
    DifficultyComplexitySliderPreviewTopLeftCellIndex,
    DifficultyComplexitySliderPreviewTopRightCellIndex,
    DifficultyComplexitySliderPreviewRelaxedLeftCellIndex,
    DifficultyComplexitySliderPreviewRelaxedRightCellIndex,
    DifficultyComplexitySliderPreviewBottomLeftCellIndex,
    DifficultyComplexitySliderPreviewBottomRightCellIndex
] as const;

const DifficultyComplexitySliderHardcoreGuardCells = [
    DifficultyComplexitySliderPreviewTopLeftCellIndex,
    DifficultyComplexitySliderPreviewTopRightCellIndex,
    DifficultyComplexitySliderPreviewBottomLeftCellIndex,
    DifficultyComplexitySliderPreviewBottomRightCellIndex
] as const;

interface Props {
    readonly activeCellCount: number;
    readonly activeCellOpacity: number;
    readonly cellIndex: number;
    readonly isHardcoreMistakes: boolean;
    readonly isRelaxedMistakes: boolean;
    readonly isStandardMistakes: boolean;
}

export const DifficultyComplexityPreviewCell = (props: Props) => {
    const { activeCellCount, activeCellOpacity, cellIndex, isHardcoreMistakes, isRelaxedMistakes, isStandardMistakes } = props;
    const { theme } = use(ThemeContext);
    const isMotionReduced = useReduceMotion();
    const previewLayoutTransition = LinearTransition.duration(DifficultyComplexitySliderPreviewLayoutAnimationDurationMs);
    const layoutTransitionProps = isMotionReduced ? {} : { layout: previewLayoutTransition };
    const cellRank = (cellIndex * DifficultyComplexitySliderCellRankMultiplier) % DifficultyComplexityPreviewCells.length;
    const isActive = cellRank < activeCellCount;
    const isMistakeCell =
        isStandardMistakes && DifficultyComplexitySliderStandardMistakeCells.some(mistakeCellIndex => mistakeCellIndex === cellIndex);
    const isRelaxedAccentCell =
        isRelaxedMistakes && DifficultyComplexitySliderRelaxedAccentCells.some(accentCellIndex => accentCellIndex === cellIndex);
    const isHardcoreGuardCell =
        isHardcoreMistakes && DifficultyComplexitySliderHardcoreGuardCells.some(guardCellIndex => guardCellIndex === cellIndex);
    const isDecoratedCell = isMistakeCell || isRelaxedAccentCell || isHardcoreGuardCell;
    let cellOpacity = DifficultyComplexitySliderPreviewInactiveCellOpacity;
    let cellScale = DifficultyComplexitySliderPreviewInactiveCellScale;
    let cellBackgroundColor = theme.colors.text.hint;

    if (isActive) {
        cellOpacity = activeCellOpacity;
        cellScale = DifficultyComplexitySliderPreviewActiveCellScale;
        cellBackgroundColor = theme.colors.text.primary;
    }

    if (isDecoratedCell) {
        cellOpacity = DifficultyComplexitySliderPreviewDecoratedCellOpacity;
        cellScale = DifficultyComplexitySliderPreviewActiveCellScale;
    }

    if (isHardcoreGuardCell) {
        cellBackgroundColor = theme.colors.candidate.fill;
    }

    if (isRelaxedAccentCell) {
        cellBackgroundColor = theme.colors.accent;
    }

    if (isMistakeCell) {
        cellBackgroundColor = theme.colors.danger;
    }

    const cellBorderColor = isHardcoreGuardCell ? theme.colors.text.primary : cellBackgroundColor;
    const cellStyles = [
        resolveUnistyleForAnimated(styles.previewCell),
        {
            backgroundColor: cellBackgroundColor,
            borderColor: cellBorderColor,
            borderWidth: isHardcoreGuardCell ? 1 : 0,
            opacity: cellOpacity,
            transform: [{ scale: cellScale }]
        }
    ];

    return <Animated.View style={cellStyles} {...layoutTransitionProps} />;
};
