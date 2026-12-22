import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { mixColors } from '@suuudokuuu/ui/theme';

import type { ThemeInterface } from '@suuudokuuu/ui/theme';

const darkSheetElevation = 0.1;

export const getSheetBackgroundColor = (theme: Pick<ThemeInterface, 'colors'>, colorScheme: ColorSchemaEnum): string =>
    colorScheme === ColorSchemaEnum.Dark
        ? mixColors(theme.colors.background, theme.colors.ink, darkSheetElevation)
        : theme.colors.background;
