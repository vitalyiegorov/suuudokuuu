import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { use } from 'react';

import { ThemeContext } from '../../theme/context/theme.context';

import type { CellInterface } from '@suuudokuuu/generator';
import type { StyleProp, ViewStyle } from 'react-native';

export const useCellBorderStyles = (cell: CellInterface, cellMargin: number): StyleProp<ViewStyle>[] => {
    const { colorScheme, theme } = use(ThemeContext);
    const { ink, surface } = theme.colors;

    const { fieldGroupHeight, fieldGroupWidth, fieldSize } = defaultSudokuConfig;
    const isLastRow = cell.y === fieldSize - 1;
    const isLastColumn = cell.x === fieldSize - 1;
    const innerLineColor = colorScheme === ColorSchemaEnum.Dark && !theme.hasErrorOutline ? surface.border : ink;
    const styles: StyleProp<ViewStyle>[] = [
        {
            borderColor: ink,
            borderLeftColor: cell.x % fieldGroupWidth === 0 ? ink : innerLineColor,
            borderTopColor: cell.y % fieldGroupHeight === 0 ? ink : innerLineColor
        }
    ];

    if (isLastColumn) {
        styles.push({ borderRightWidth: 1 });
    } else if ((cell.x + 1) % fieldGroupWidth === 0) {
        styles.push({ borderRightWidth: 1, marginRight: cellMargin });
    }

    if (isLastRow) {
        styles.push({ borderBottomWidth: 1 });
    } else if ((cell.y + 1) % fieldGroupHeight === 0) {
        styles.push({ borderBottomWidth: 1, marginBottom: cellMargin });
    }

    return styles;
};
