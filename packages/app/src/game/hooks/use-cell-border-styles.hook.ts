import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { use } from 'react';

import { ThemeContext } from '../../theme/context/theme.context';

import type { CellInterface } from '@suuudokuuu/generator';
import type { ViewStyle } from 'react-native';

const { fieldGroupHeight, fieldGroupWidth } = defaultSudokuConfig;

export const useCellBorderStyles = (cell: Pick<CellInterface, 'x' | 'y'>): ViewStyle => {
    const { colorScheme, theme } = use(ThemeContext);
    const { ink, surface } = theme.colors;

    const innerLineColor = colorScheme === ColorSchemaEnum.Dark && !theme.hasErrorOutline ? surface.border : ink;

    return {
        borderColor: ink,
        borderLeftColor: cell.x % fieldGroupWidth === 0 ? ink : innerLineColor,
        borderTopColor: cell.y % fieldGroupHeight === 0 ? ink : innerLineColor,
        ...((cell.x + 1) % fieldGroupWidth === 0 && { borderRightWidth: 1 }),
        ...((cell.y + 1) % fieldGroupHeight === 0 && { borderBottomWidth: 1 })
    };
};
