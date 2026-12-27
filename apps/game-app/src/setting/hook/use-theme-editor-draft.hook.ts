import { useLingui } from '@lingui/react/macro';
import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { isNotEmptyString } from '@rnw-community/shared';

import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { useCustomThemes } from '../../theme/hook/use-custom-themes.hook.ts';
import { isCustomThemeId } from '../../theme/type-guard/is-custom-theme-id.type-guard.ts';
import { isPresetThemeId } from '../../theme/type-guard/is-preset-theme-id.type-guard.ts';
import { createCustomTheme } from '../../theme/util/create-custom-theme.util.ts';
import { getPresetThemeColors } from '../../theme/util/get-preset-theme-colors.util.ts';

export const useThemeEditorDraft = () => {
    const { t } = useLingui();
    const { isDarkColorSchema, theme: activeThemeId } = useSettings();
    const { customThemeId, sourceThemeId } = useLocalSearchParams<Partial<Record<'customThemeId' | 'sourceThemeId', string | string[]>>>();
    const customThemes = useCustomThemes();

    const existingTheme = customThemes.find(customTheme => customTheme.id === customThemeId);
    const resolvedSourceThemeId =
        isNotEmptyString(sourceThemeId) && (isCustomThemeId(sourceThemeId) || isPresetThemeId(sourceThemeId))
            ? sourceThemeId
            : activeThemeId;

    const [savedTheme] = useState(() => existingTheme ?? createCustomTheme(t`My theme`, resolvedSourceThemeId, customThemes));
    const [draftTheme, setDraftTheme] = useState(savedTheme);
    const [variant, setVariant] = useState<ColorSchemaEnum>(isDarkColorSchema ? ColorSchemaEnum.Dark : ColorSchemaEnum.Light);
    const draftColors = draftTheme.colors[variant];

    const renameDraft = (name: string) => {
        setDraftTheme(currentDraft => ({ ...currentDraft, name }));
    };
    const recolorDraft = (colors: typeof draftColors) => {
        setDraftTheme(currentDraft => ({
            ...currentDraft,
            colors: { ...currentDraft.colors, [variant]: colors }
        }));
    };
    const resetDraftColors = () =>
        setDraftTheme(currentDraft => ({
            ...currentDraft,
            colors: getPresetThemeColors(currentDraft.sourceTheme)
        }));

    return {
        draftColors,
        draftTheme,
        existingTheme,
        hasChanges: draftTheme !== savedTheme,
        recolorDraft,
        renameDraft,
        resetDraftColors,
        setVariant,
        variant
    };
};
