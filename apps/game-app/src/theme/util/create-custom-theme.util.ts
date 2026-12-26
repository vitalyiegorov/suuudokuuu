import { ColorSchemaEnum, ThemeEnum } from '@suuudokuuu/progress';

import { isDefined } from '@rnw-community/shared';

import { isCustomThemeId } from '../type-guard/is-custom-theme-id.type-guard.ts';

import { cloneThemeColors } from './clone-theme-colors.util.ts';
import { getTheme } from './get-theme.util.ts';

import type { CustomThemeIdType } from '../type/custom-theme-id.type.ts';
import type { ThemeIdType } from '../type/theme-id.type.ts';
import type { CustomThemeType } from '@suuudokuuu/progress';

const CustomThemeSchemaVersion = 2;
const Base36Radix = 36;
const RandomSegmentStart = 2;
const RandomSegmentEnd = 8;

const generateCustomThemeId = (): CustomThemeIdType =>
    `custom-${Date.now().toString(Base36Radix)}-${Math.random().toString(Base36Radix).slice(RandomSegmentStart, RandomSegmentEnd)}`;

const createFromPreset = (name: string, presetTheme: ThemeEnum, createdAt: number): CustomThemeType => ({
    id: generateCustomThemeId(),
    name,
    schemaVersion: CustomThemeSchemaVersion,
    sourceTheme: presetTheme,
    colors: {
        [ColorSchemaEnum.Light]: cloneThemeColors(getTheme(presetTheme, ColorSchemaEnum.Light).colors),
        [ColorSchemaEnum.Dark]: cloneThemeColors(getTheme(presetTheme, ColorSchemaEnum.Dark).colors)
    },
    createdAt,
    updatedAt: createdAt
});

export const createCustomTheme = (name: string, sourceThemeId: ThemeIdType, customThemes: readonly CustomThemeType[]): CustomThemeType => {
    const createdAt = Date.now();

    if (isCustomThemeId(sourceThemeId)) {
        const sourceCustomTheme = customThemes.find(theme => theme.id === sourceThemeId);

        if (isDefined(sourceCustomTheme)) {
            return {
                ...sourceCustomTheme,
                id: generateCustomThemeId(),
                name,
                colors: {
                    [ColorSchemaEnum.Light]: cloneThemeColors(sourceCustomTheme.colors[ColorSchemaEnum.Light]),
                    [ColorSchemaEnum.Dark]: cloneThemeColors(sourceCustomTheme.colors[ColorSchemaEnum.Dark])
                },
                createdAt,
                updatedAt: createdAt
            };
        }

        return createFromPreset(name, ThemeEnum.BlackAndWhite, createdAt);
    }

    return createFromPreset(name, sourceThemeId, createdAt);
};
