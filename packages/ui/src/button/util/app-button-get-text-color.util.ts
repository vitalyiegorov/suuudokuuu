import type { AppButtonVariantType } from '../type/app-button-variant.type.ts';
import type { ThemeInterface } from '@suuudokuuu/theme';

export const appButtonGetTextColor = (theme: Pick<ThemeInterface, 'colors'>, variant: AppButtonVariantType) => {
    switch (variant) {
        case 'secondary':
            return theme.colors.surface.subtleText;
        case 'ghost':
            return theme.colors.text.primary;
        case 'inverted':
            return theme.colors.surface.raisedText;
        case 'dangerFilled':
            return theme.colors.dangerText;
        case 'boardSelected':
            return theme.colors.board.selectedText;
        case 'glass':
            return theme.colors.text.primary;
        case 'primary':
        default:
            return theme.colors.inkText;
    }
};
