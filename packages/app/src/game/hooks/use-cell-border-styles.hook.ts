import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { use } from 'react';

import { useSettings } from '../../settings/query/use-settings.query';
import { ThemeContext } from '../../theme/context/theme.context';

import type { CellInterface, Sudoku } from '@suuudokuuu/generator';
import type { StyleProp, ViewStyle } from 'react-native';

export const useCellBorderStyles = (sudoku: Sudoku, cell: CellInterface, cellMargin: number): StyleProp<ViewStyle>[] => {
    const { theme } = use(ThemeContext);
    const { isDarkColorSchema } = useSettings();

    const innerLineColor = isDarkColorSchema && !theme.hasErrorOutline ? theme.colors.surface.border : theme.colors.ink;
    const isFirstInCellGroupX = cell.x % defaultSudokuConfig.fieldGroupWidth === 0;
    const isFirstInCellGroupY = cell.y % defaultSudokuConfig.fieldGroupHeight === 0;
    const styles: StyleProp<ViewStyle>[] = [
        {
            borderColor: theme.colors.ink,
            ...(!isFirstInCellGroupX && { borderLeftColor: innerLineColor }),
            ...(!isFirstInCellGroupY && { borderTopColor: innerLineColor })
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
