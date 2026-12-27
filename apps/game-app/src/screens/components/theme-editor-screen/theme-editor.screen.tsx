import { useLingui } from '@lingui/react/macro';
import { ColorSchemaEnum, CustomThemeService } from '@suuudokuuu/progress';
import { validateCustomThemeColors } from '@suuudokuuu/theme';
import { AppButton, AppSettingsDivider, AppSettingsSection } from '@suuudokuuu/ui';
import * as Effect from 'effect/Effect';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import { Fragment, use, useState } from 'react';
import { TextInput, View } from 'react-native';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { Alert } from '../../../@generic/components/alert/alert.ts';
import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page.tsx';
import { GlassIconButton } from '../../../@generic/components/glass-icon-button/glass-icon-button.tsx';
import { StickyFooterBand } from '../../../@generic/components/sticky-footer-band/sticky-footer-band.tsx';
import { appRuntime } from '../../../@generic/runtime/app.runtime.ts';
import { logErrorCause } from '../../../@generic/utils/log-error-cause.util.ts';
import { ThemeEditorColorRow } from '../../../settings/component/theme-editor-color-row/theme-editor-color-row.tsx';
import { ThemeEditorColorSheet } from '../../../settings/component/theme-editor-color-sheet/theme-editor-color-sheet.tsx';
import { ThemePreviewBoard } from '../../../settings/component/theme-preview-board/theme-preview-board.tsx';
import { useThemeTokenLabels } from '../../../settings/hooks/use-theme-token-labels.hook.ts';
import { useSettings } from '../../../settings/query/use-settings.query.ts';
import { CustomThemeNameMaxLength } from '../../../theme/constant/custom-theme.constant.ts';
import { ThemeEditorSections } from '../../../theme/constant/theme-editor-sections.constant.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { useCustomThemes } from '../../../theme/query/use-custom-themes.query.ts';
import { isCustomThemeId } from '../../../theme/type-guard/is-custom-theme-id.type-guard.ts';
import { isPresetThemeId } from '../../../theme/type-guard/is-preset-theme-id.type-guard.ts';
import { cloneThemeColors } from '../../../theme/utils/clone-theme-colors.util.ts';
import { createCustomTheme } from '../../../theme/utils/create-custom-theme.util.ts';
import { getTheme } from '../../../theme/utils/get-theme.util.ts';

import { ThemeEditorScreenSelectors } from './theme-editor-screen.selectors.ts';
import { ThemeEditorScreenStyles as styles } from './theme-editor-screen.styles.ts';

import type { ThemeEditorTokenInterface } from '../../../theme/interface/theme-editor-token.interface.ts';
import type { ThemeIdType } from '../../../theme/types/theme-id.type.ts';

// oxlint-disable-next-line max-lines-per-function -- Layout/form component requires many lines
export const ThemeEditorScreen = () => {
    const { t } = useLingui();
    const { customThemeId, sourceThemeId } = useLocalSearchParams<{ customThemeId?: string; sourceThemeId?: string }>();
    const { changeTheme, theme } = use(ThemeContext);
    const customThemes = useCustomThemes();
    const { isDarkColorSchema, theme: activeThemeId } = useSettings();
    const { getSectionTitle, getTokenLabel } = useThemeTokenLabels();

    const existingTheme = customThemes.find(customTheme => customTheme.id === customThemeId);
    const isExistingTheme = isDefined(existingTheme);
    const initialVariant = isDarkColorSchema ? ColorSchemaEnum.Dark : ColorSchemaEnum.Light;
    const resolvedSourceThemeId: ThemeIdType =
        isNotEmptyString(sourceThemeId) && (isCustomThemeId(sourceThemeId) || isPresetThemeId(sourceThemeId))
            ? sourceThemeId
            : activeThemeId;

    const [savedTheme] = useState(() => existingTheme ?? createCustomTheme(t`My theme`, resolvedSourceThemeId, customThemes));
    const [draftTheme, setDraftTheme] = useState(savedTheme);
    const [variant, setVariant] = useState<ColorSchemaEnum>(initialVariant);
    const [editedToken, setEditedToken] = useState<ThemeEditorTokenInterface | null>(null);
    const [hasNameError, setHasNameError] = useState(false);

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

    const draftColors = draftTheme.colors[variant];
    const contrastIssues = validateCustomThemeColors(draftColors);

    const handleNameChange = (name: string) => {
        setHasNameError(false);
        setDraftTheme(currentDraft => ({ ...currentDraft, name }));
    };
    const handleTokenConfirm = (value: string) => {
        if (isDefined(editedToken)) {
            setDraftTheme(currentDraft => ({
                ...currentDraft,
                colors: { ...currentDraft.colors, [variant]: editedToken.setValue(currentDraft.colors[variant], value) }
            }));
        }
        setEditedToken(null);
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

        if (contrastIssues.length > 0) {
            Alert(t`Low contrast`, t`Some color combinations are hard to read. Save anyway?`, [
                { text: t`Cancel`, style: 'cancel' },
                { text: t`Save anyway`, onPress: persistDraft }
            ]);

            return;
        }

        persistDraft();
    };
    const handleDelete = () => {
        Alert(t`Delete theme`, t`This theme will be removed permanently.`, [
            { text: t`Cancel`, style: 'cancel' },
            {
                text: t`Delete`,
                style: 'destructive',
                onPress: () => {
                    appRuntime.runFork(
                        Effect.flatMap(CustomThemeService, customThemeService => customThemeService.remove(draftTheme.id)).pipe(
                            Effect.tap(() =>
                                Effect.sync(() => {
                                    if (activeThemeId === draftTheme.id) {
                                        changeTheme(draftTheme.sourceTheme);
                                    }
                                    leaveEditor();
                                })
                            ),
                            Effect.tapCause(logErrorCause)
                        )
                    );
                }
            }
        ]);
    };
    const handleReset = () => {
        setDraftTheme(currentDraft => ({
            ...currentDraft,
            colors: {
                [ColorSchemaEnum.Light]: cloneThemeColors(getTheme(currentDraft.sourceTheme, ColorSchemaEnum.Light).colors),
                [ColorSchemaEnum.Dark]: cloneThemeColors(getTheme(currentDraft.sourceTheme, ColorSchemaEnum.Dark).colors)
            }
        }));
    };
    const handleDuplicate = () => {
        const draftThemeName = draftTheme.name;
        const duplicateName = t`${draftThemeName} copy`;

        appRuntime.runFork(
            Effect.flatMap(CustomThemeService, customThemeService =>
                customThemeService.upsert(createCustomTheme(duplicateName, draftTheme.id, customThemes))
            ).pipe(
                Effect.tap(() => Effect.sync(leaveEditor)),
                Effect.tapCause(logErrorCause)
            )
        );
    };
    const handleSelectLightVariant = () => setVariant(ColorSchemaEnum.Light);
    const handleSelectDarkVariant = () => setVariant(ColorSchemaEnum.Dark);
    const handleColorSheetCancel = () => setEditedToken(null);

    const nameInputStyles = [
        styles.nameInput,
        {
            backgroundColor: theme.colors.surface.raised,
            borderColor: hasNameError ? theme.colors.danger : theme.colors.surface.border,
            color: theme.colors.surface.raisedText
        }
    ];
    const warningTextStyles = [styles.warning, { color: theme.colors.danger }];
    const editedTokenValue = isDefined(editedToken) ? editedToken.getValue(draftColors) : '';
    const editedTokenLabel = isDefined(editedToken) ? getTokenLabel(editedToken.key) : '';
    const lightVariantButtonVariant = variant === ColorSchemaEnum.Light ? 'primary' : 'secondary';
    const darkVariantButtonVariant = variant === ColorSchemaEnum.Dark ? 'primary' : 'secondary';
    const footer = (
        <StickyFooterBand contentStyle={styles.footer}>
            <GlassIconButton accessibilityLabel={t`Reset`} onPress={handleReset}>
                <RotateCcw color={theme.colors.surface.raisedText} />
            </GlassIconButton>
            <View style={styles.saveButton}>
                <AppButton onPress={handleSave} size="large" testID={ThemeEditorScreenSelectors.SaveButton} text={t`Save`} />
            </View>
        </StickyFooterBand>
    );

    return (
        <CollapsibleChromePage
            contentContainerStyle={styles.scrollContent}
            footer={footer}
            testID={ThemeEditorScreenSelectors.Root}
            title={t`Theme editor`}
        >
            <TextInput
                maxLength={CustomThemeNameMaxLength}
                onChangeText={handleNameChange}
                placeholder={t`Theme name`}
                placeholderTextColor={theme.colors.text.hint}
                style={nameInputStyles}
                testID={ThemeEditorScreenSelectors.NameInput}
                value={draftTheme.name}
            />
            {hasNameError && <BlackText style={warningTextStyles}>{t`Enter a theme name`}</BlackText>}

            <View style={styles.variantRow}>
                <AppButton
                    onPress={handleSelectLightVariant}
                    size="compact"
                    style={styles.variantButton}
                    text={t`Light`}
                    variant={lightVariantButtonVariant}
                />
                <AppButton
                    onPress={handleSelectDarkVariant}
                    size="compact"
                    style={styles.variantButton}
                    text={t`Dark`}
                    variant={darkVariantButtonVariant}
                />
            </View>

            <ThemePreviewBoard colors={draftColors} />

            {contrastIssues.map(issue => {
                const foregroundLabel = getTokenLabel(issue.foregroundKey);
                const backgroundLabel = getTokenLabel(issue.backgroundKey);
                const contrastRatioText = issue.contrastRatio.toFixed(1);
                const { minimumRatio } = issue;

                return (
                    <BlackText key={`${issue.foregroundKey}-${issue.backgroundKey}`} style={warningTextStyles}>
                        {t`${foregroundLabel} on ${backgroundLabel}: ${contrastRatioText} — minimum ${minimumRatio}`}
                    </BlackText>
                );
            })}

            {ThemeEditorSections.map(section => (
                <AppSettingsSection key={section.key} title={getSectionTitle(section.key)}>
                    {section.tokens.map((token, index) => {
                        const handleTokenPress = () => setEditedToken(token);
                        const tokenValue = token.getValue(draftColors);

                        return (
                            <Fragment key={token.key}>
                                {index > 0 && <AppSettingsDivider />}
                                <ThemeEditorColorRow label={getTokenLabel(token.key)} onPress={handleTokenPress} value={tokenValue} />
                            </Fragment>
                        );
                    })}
                </AppSettingsSection>
            ))}

            {isExistingTheme && (
                <View style={styles.actionsRow}>
                    <AppButton
                        onPress={handleDuplicate}
                        size="compact"
                        style={styles.actionButton}
                        text={t`Duplicate`}
                        variant="secondary"
                    />
                    <AppButton
                        onPress={handleDelete}
                        size="compact"
                        style={styles.actionButton}
                        testID={ThemeEditorScreenSelectors.DeleteButton}
                        text={t`Delete`}
                        variant="secondary"
                    />
                </View>
            )}

            {isDefined(editedToken) && (
                <ThemeEditorColorSheet
                    initialValue={editedTokenValue}
                    isVisible
                    label={editedTokenLabel}
                    onCancel={handleColorSheetCancel}
                    onConfirm={handleTokenConfirm}
                />
            )}
        </CollapsibleChromePage>
    );
};
