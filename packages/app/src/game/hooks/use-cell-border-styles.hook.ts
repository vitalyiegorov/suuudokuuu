import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { use } from 'react';

import { ThemeContext } from '../../theme/context/theme.context';

import type { CellInterface, Sudoku } from '@suuudokuuu/generator';
import type { StyleProp, ViewStyle } from 'react-native';

export const useCellBorderStyles = (sudoku: Sudoku, cell: CellInterface, cellMargin: number): StyleProp<ViewStyle>[] => {
    const { colorScheme, theme } = use(ThemeContext);
    const { ink, surface } = theme.colors;

    const innerLineColor = colorScheme === ColorSchemaEnum.Dark && !theme.hasErrorOutline ? surface.border : ink;
    const styles: StyleProp<ViewStyle>[] = [
        {
            borderColor: ink,
            borderLeftColor: cell.x % defaultSudokuConfig.fieldGroupWidth === 0 ? ink : innerLineColor,
            borderTopColor: cell.y % defaultSudokuConfig.fieldGroupHeight === 0 ? ink : innerLineColor
        }
    ];

    if (sudoku.isLastInCellGroupX(cell)) {
        styles.push([{ borderRightWidth: 1, marginRight: cellMargin }]);
    }

    if (sudoku.isLastInCellGroupY(cell)) {
        styles.push([{ borderBottomWidth: 1, marginBottom: cellMargin }]);
    }

    if (sudoku.isLastInRow(cell)) {
        styles.push({ borderBottomWidth: 1 });
    }

    if (sudoku.isLastInColumn(cell)) {
        styles.push({ borderRightWidth: 1 });
    }

    return styles;
};
