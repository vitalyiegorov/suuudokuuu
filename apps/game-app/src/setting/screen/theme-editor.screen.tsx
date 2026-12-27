import { useLingui } from '@lingui/react/macro';
import { ColorSchemaEnum, CustomThemeService } from '@suuudokuuu/progress';
import { validateCustomThemeColors } from '@suuudokuuu/theme';
import * as Effect from 'effect/Effect';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { use, useState } from 'react';

import { isDefined, isNotEmptyArray, isNotEmptyString } from '@rnw-community/shared';

import { Alert } from '../../@generic/util/alert.util.ts';
import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { useCustomThemes } from '../../theme/hook/use-custom-themes.hook.ts';
import { isCustomThemeId } from '../../theme/type-guard/is-custom-theme-id.type-guard.ts';
import { isPresetThemeId } from '../../theme/type-guard/is-preset-theme-id.type-guard.ts';
import { createCustomTheme } from '../../theme/util/create-custom-theme.util.ts';
import { getPresetThemeColors } from '../../theme/util/get-preset-theme-colors.util.ts';
import { ThemeEditorActions } from '../component/theme-editor-actions.component.tsx';
import { ThemeEditorColorSections } from '../component/theme-editor-color-sections.component.tsx';
import { ThemeEditorContrastWarnings } from '../component/theme-editor-contrast-warnings.component.tsx';
import { ThemeEditorFooter } from '../component/theme-editor-footer.component.tsx';
import { ThemeEditorNameInput } from '../component/theme-editor-name-input.component.tsx';
import { ThemeEditorVariantSwitch } from '../component/theme-editor-variant-switch.component.tsx';
import { ThemePreviewBoard } from '../component/theme-preview-board.component.tsx';
import { ThemeEditorScreenSelectorsEnum } from '../enum/theme-editor-screen-selectors.enum.ts';
import { ThemeEditorScreenStyles as styles } from '../style/theme-editor-screen.style.ts';

export const ThemeEditorScreen = () => {
    const { t } = useLingui();
    const { isDarkColorSchema, theme: activeThemeId } = useSettings();
    const { customThemeId, sourceThemeId } = useLocalSearchParams<Partial<Record<'customThemeId' | 'sourceThemeId', string | string[]>>>();
    const { changeTheme } = use(ThemeContext);
    const customThemes = useCustomThemes();

    const existingTheme = customThemes.find(customTheme => customTheme.id === customThemeId);
    const resolvedSourceThemeId =
        isNotEmptyString(sourceThemeId) && (isCustomThemeId(sourceThemeId) || isPresetThemeId(sourceThemeId))
            ? sourceThemeId
            : activeThemeId;

    const [savedTheme] = useState(() => existingTheme ?? createCustomTheme(t`My theme`, resolvedSourceThemeId, customThemes));
    const [draftTheme, setDraftTheme] = useState(savedTheme);
    const [variant, setVariant] = useState<ColorSchemaEnum>(isDarkColorSchema ? ColorSchemaEnum.Dark : ColorSchemaEnum.Light);
    const [hasNameError, setHasNameError] = useState(false);
    const draftColors = draftTheme.colors[variant];

    const disablePrevention = usePreventRemove(draftTheme !== savedTheme, ({ repeat }) => {
        Alert(t`Discard changes?`, t`All progress will be lost`, [
            { text: t`Cancel`, style: 'cancel' },
            { text: t`OK`, onPress: repeat }
        ]);
    });

    const leaveEditor = () => {
        disablePrevention();
        router.back();
    };
    const handleNameChange = (name: string) => {
        setHasNameError(false);
        setDraftTheme(currentDraft => ({ ...currentDraft, name }));
    };
    const handleColorsChange = (colors: typeof draftColors) => {
        setDraftTheme(currentDraft => ({ ...currentDraft, colors: { ...currentDraft.colors, [variant]: colors } }));
    };
    const persistDraft = () => {
        appRuntime.runFork(
            Effect.flatMap(CustomThemeService, customThemeService =>
                customThemeService.upsert({ ...draftTheme, name: draftTheme.name.trim(), updatedAt: Date.now() })
            ).pipe(
                Effect.tap(() =>
                    Effect.sync(() => {
                        changeTheme(draftTheme.id);
                        leaveEditor();
                    })
                ),
                Effect.tapCause(logErrorCause)
            )
        );
    };
    const handleSave = () => {
        if (!isNotEmptyString(draftTheme.name.trim())) {
            setHasNameError(true);

            return;
        }

        if (isNotEmptyArray(validateCustomThemeColors(draftColors))) {
            Alert(t`Low contrast`, t`Some color combinations are hard to read. Save anyway?`, [
                { text: t`Cancel`, style: 'cancel' },
                { text: t`Save anyway`, onPress: persistDraft }
            ]);
        } else {
            persistDraft();
        }
    };
    const handleReset = () => setDraftTheme(currentDraft => ({ ...currentDraft, colors: getPresetThemeColors(currentDraft.sourceTheme) }));

    return (
        <CollapsibleChromePage
            contentContainerStyle={styles.scrollContent}
            footer={<ThemeEditorFooter onReset={handleReset} onSave={handleSave} />}
            testID={ThemeEditorScreenSelectorsEnum.Root}
            title={t`Theme editor`}
        >
            <ThemeEditorNameInput hasError={hasNameError} name={draftTheme.name} onChange={handleNameChange} />

            <ThemeEditorVariantSwitch onChange={setVariant} variant={variant} />

            <ThemePreviewBoard colors={draftColors} />

            <ThemeEditorContrastWarnings colors={draftColors} />

            <ThemeEditorColorSections colors={draftColors} onChange={handleColorsChange} />

            {isDefined(existingTheme) && <ThemeEditorActions draftTheme={draftTheme} onLeave={leaveEditor} />}
        </CollapsibleChromePage>
    );
};
