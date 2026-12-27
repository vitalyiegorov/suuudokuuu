import { useLingui } from '@lingui/react/macro';
import { CustomThemeService } from '@suuudokuuu/progress';
import { validateCustomThemeColors } from '@suuudokuuu/theme';
import * as Effect from 'effect/Effect';
import { router, usePreventRemove } from 'expo-router';
import { use, useState } from 'react';

import { isDefined, isNotEmptyArray, isNotEmptyString } from '@rnw-community/shared';

import { Alert } from '../../@generic/util/alert.util.ts';
import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ThemeEditorActions } from '../component/theme-editor-actions.component.tsx';
import { ThemeEditorColorSections } from '../component/theme-editor-color-sections.component.tsx';
import { ThemeEditorContrastWarnings } from '../component/theme-editor-contrast-warnings.component.tsx';
import { ThemeEditorFooter } from '../component/theme-editor-footer.component.tsx';
import { ThemeEditorNameInput } from '../component/theme-editor-name-input.component.tsx';
import { ThemeEditorVariantSwitch } from '../component/theme-editor-variant-switch.component.tsx';
import { ThemePreviewBoard } from '../component/theme-preview-board.component.tsx';
import { ThemeEditorScreenSelectorsEnum } from '../enum/theme-editor-screen-selectors.enum.ts';
import { useThemeEditorDraft } from '../hook/use-theme-editor-draft.hook.ts';
import { ThemeEditorScreenStyles as styles } from '../style/theme-editor-screen.style.ts';

export const ThemeEditorScreen = () => {
    const { t } = useLingui();
    const { changeTheme } = use(ThemeContext);
    const editor = useThemeEditorDraft();
    const { draftColors, draftTheme, existingTheme } = editor;
    const [hasNameError, setHasNameError] = useState(false);

    const disablePrevention = usePreventRemove(editor.hasChanges, ({ repeat }) => {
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
        editor.renameDraft(name);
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

    return (
        <CollapsibleChromePage
            contentContainerStyle={styles.scrollContent}
            footer={<ThemeEditorFooter onReset={editor.resetDraftColors} onSave={handleSave} />}
            testID={ThemeEditorScreenSelectorsEnum.Root}
            title={t`Theme editor`}
        >
            <ThemeEditorNameInput hasError={hasNameError} name={draftTheme.name} onChange={handleNameChange} />

            <ThemeEditorVariantSwitch onChange={editor.setVariant} variant={editor.variant} />

            <ThemePreviewBoard colors={draftColors} />

            <ThemeEditorContrastWarnings colors={draftColors} />

            <ThemeEditorColorSections colors={draftColors} onChange={editor.recolorDraft} />

            {isDefined(existingTheme) && <ThemeEditorActions draftTheme={draftTheme} onLeave={leaveEditor} />}
        </CollapsibleChromePage>
    );
};
