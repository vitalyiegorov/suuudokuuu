import { SpacingConstant } from '@suuudokuuu/theme';
import { Platform } from 'react-native';

export const FloatingTabBarConstant = {
    bottomMargin: Platform.select({ web: 0, default: 16 }),
    itemHeight: 56,
    pillRadius: 999,
    rowPadding: SpacingConstant.xs
};
