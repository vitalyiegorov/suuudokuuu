import { ContentWidthConstant, RadiusConstant, SpacingConstant, TypographyConstant } from '@suuudokuuu/theme';

import type { UnistylesThemeInterface } from '@suuudokuuu/theme';

export const UnistylesSharedTokensConstant: Omit<UnistylesThemeInterface, 'colors'> = {
    spacing: SpacingConstant,
    typography: TypographyConstant,
    radius: RadiusConstant,
    contentWidth: ContentWidthConstant
};
