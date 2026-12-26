import { useLingui } from '@lingui/react/macro';
import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { use } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { cubicBezier, interpolateColor } from 'react-native-reanimated';

import { animationEaseOutCurveConstant } from '../../../../@generic/constant/animation-ease-out-curve.constant.ts';
import { CellStyles as cellStyles } from '../../../../@generic/styles/cell.styles.ts';
import { applyColorAlpha } from '../../../../@generic/util/apply-color-alpha.util.ts';
import { useCellFontSize } from '../../../../game/hooks/use-cell-font-size.hook.ts';
import { gameGetCellAccessibilityLabel } from '../../../../game/utils/game-get-cell-accessibility-label.util.ts';
import { gameGetCellCornerRadius } from '../../../../game/utils/game-get-cell-corner-radius.util.ts';
import { gameGetCellGap } from '../../../../game/utils/game-get-cell-gap.util.ts';
import { useReduceMotion } from '../../../../preference/hook/use-reduce-motion.hook.ts';
import { ThemeContext } from '../../../../theme/context/theme.context.ts';
import { ImportCellToneEnum } from '../enums/import-cell-tone.enum.ts';
import { ImportScreenSelectors } from '../import-screen.selectors.ts';

import { ImportBoardCellStyles as styles } from './import-board-cell.styles.ts';

import type { CellInterface } from '@suuudokuuu/generator';

const conflictTintAlpha = 0.12;
const digitEnterDurationMs = 200;
const digitEnterRowDelayMs = 25;
const digitEnterEasing = cubicBezier(...animationEaseOutCurveConstant);
const digitEnterKeyframes = {
    from: { opacity: 0, transform: [{ scale: 0.9 }] },
    to: { opacity: 1, transform: [{ scale: 1 }] }
};
const digitFadeKeyframes = { from: { opacity: 0 }, to: { opacity: 1 } };

const errorForegroundBlend = 0.25;
const accentForegroundBlend = 0.25;

interface Props {
    readonly tone: ImportCellToneEnum;
    readonly cell: CellInterface;
    readonly cellSize: number;
    readonly cellMargin: number;
    readonly isSelected: boolean;
    readonly onSelect: (cell: CellInterface) => void;
}

export const ImportBoardCell = ({ cell, cellSize, cellMargin, isSelected, tone, onSelect }: Props) => {
    const { i18n, t } = useLingui();
    const { theme } = use(ThemeContext);
    const isMotionReduced = useReduceMotion();
    const fontSize = useCellFontSize(cellSize);

    const isConflict = tone === ImportCellToneEnum.CONFLICT || tone === ImportCellToneEnum.UNCERTAIN_CONFLICT;
    const isEntry = tone === ImportCellToneEnum.ENTRY || tone === ImportCellToneEnum.UNCERTAIN_ENTRY;
    const isUncertain =
        tone === ImportCellToneEnum.UNCERTAIN ||
        tone === ImportCellToneEnum.UNCERTAIN_ENTRY ||
        tone === ImportCellToneEnum.UNCERTAIN_CONFLICT;
    const isEmpty = cell.value === defaultSudokuConfig.blankCellValue;
    const valueBackgroundColor = isEmpty || isEntry ? theme.colors.surface.raised : theme.colors.board.filled;
    const backgroundColor = isConflict ? applyColorAlpha(theme.colors.danger, conflictTintAlpha) : valueBackgroundColor;
    const cornerStyle = gameGetCellCornerRadius(cell, cellMargin);
    const containerStyles = [cellStyles.container(cellSize), { backgroundColor }, cornerStyle, gameGetCellGap(cell, cellMargin)];
    const accentColor = interpolateColor(
        accentForegroundBlend,
        [0, 1],
        [applyColorAlpha(theme.colors.accent, 1), theme.colors.text.primary]
    );
    const ringStyles = [styles.ring, cornerStyle, { borderColor: accentColor }];
    const cellText = isEmpty ? '' : String(cell.value);
    const cellLabel = i18n._(
        gameGetCellAccessibilityLabel({ candidates: [], cell, eliminatedCandidates: [], isEmpty, isWrong: isConflict })
    );
    const accessibilityLabel = [cellLabel, ...(isEntry ? [t`handwritten`] : []), ...(isUncertain ? [t`check this digit`] : [])].join(', ');
    const accessibilityState = { selected: isSelected };
    const errorColor = interpolateColor(errorForegroundBlend, [0, 1], [theme.colors.danger, theme.colors.text.primary]);
    const uncertaintyStyles = [
        styles.uncertainty,
        cornerStyle,
        isSelected && styles.selectedUncertainty,
        { borderColor: theme.colors.text.primary }
    ];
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

    const handlePress = () => onSelect(cell);

    return (
        <Pressable
            accessibilityLabel={accessibilityLabel}
            accessibilityRole="button"
            accessibilityState={accessibilityState}
            onPress={handlePress}
            style={containerStyles}
            tabIndex={-1}
            testID={`${ImportScreenSelectors.Cell}.${cell.y}-${cell.x}`}
        >
            <Animated.Text allowFontScaling={false} style={digitStyles}>
                {cellText}
            </Animated.Text>
            {isUncertain ? <View pointerEvents="none" style={uncertaintyStyles} /> : null}
            {isSelected ? <View pointerEvents="none" style={ringStyles} /> : null}
        </Pressable>
    );
};
