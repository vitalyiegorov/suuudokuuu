import { use } from 'react';
import { Text, View } from 'react-native';

import { CellStyles as cellStyles } from '../../../@generic/styles/cell.styles.ts';
import { useCellFontSize } from '../../../game/hooks/use-cell-font-size.hook.ts';
import { gameGetCellCornerRadius } from '../../../game/utils/game-get-cell-corner-radius.util.ts';
import { gameGetCellGap } from '../../../game/utils/game-get-cell-gap.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';

import type { CellInterface, Sudoku } from '@suuudokuuu/generator';

interface Props {
    readonly sudoku: Sudoku;
    readonly cell: CellInterface;
    readonly cellSize: number;
    readonly cellMargin: number;
    readonly isHighlighted: boolean;
}

export const ReplayFieldCell = ({ sudoku, cell, cellSize, cellMargin, isHighlighted }: Props) => {
    const { theme } = use(ThemeContext);
    const fontSize = useCellFontSize(cellSize);

    const value = String(cell.value);
    const isEmpty = sudoku.isBlankCell(cell);
    const filledCellBackgroundColor = isEmpty ? theme.colors.surface.raised : theme.colors.board.filled;
    const cellBackgroundColor = isHighlighted ? theme.colors.board.selected : filledCellBackgroundColor;

    const containerStyles = [
        cellStyles.container(cellSize),
        { backgroundColor: cellBackgroundColor },
        gameGetCellCornerRadius(cell, cellMargin),
        gameGetCellGap(cell, cellMargin)
    ];

    const filledTextColor = isHighlighted ? theme.colors.board.selectedText : theme.colors.ink;
    const textColor = isEmpty ? theme.colors.board.emptyText : filledTextColor;
    const textStyles = [{ fontSize, color: textColor }];
    const cellValue = isEmpty ? '' : value;

    return (
        <View key={`cell-${cell.y}-${cell.x}`} style={containerStyles}>
            <Text allowFontScaling={false} style={textStyles}>
                {cellValue}
            </Text>
        </View>
    );
};
