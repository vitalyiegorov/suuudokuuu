import { useLingui } from '@lingui/react/macro';
import { CellMargin, FontSizes, Languages, MotionPreferences } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import { router, useNavigation } from 'expo-router';
import { useRef } from 'react';

import { isDefined } from '@rnw-community/shared';

import { Alert } from '../../@generic/util/alert.util.ts';
import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { updateSettings } from '../../preference/util/update-settings.util.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { i18nActivateLanguage } from '../../storage/util/i18n-activate-language.util.ts';
import { SettingsOptionSheetSelectors } from '../component/settings-option-sheet/settings-option-sheet.selectors.ts';

import { useSettingsOptionDescriptions } from './use-settings-option-descriptions.hook.ts';
import { useSettingsOptionLabels } from './use-settings-option-labels.hook.ts';

import type { SettingsOptionSheetItemInterface } from '../interface/settings-option-sheet-item.interface.ts';
import type { SettingsType } from '@suuudokuuu/progress';

interface SettingsOptionSheetConfig {
    readonly description: string;
    readonly items: readonly SettingsOptionSheetItemInterface[];
    readonly title: string;
}

export const useSettingsOptionSheetConfig = (setting: string | null): SettingsOptionSheetConfig | null => {
    const { t } = useLingui();
    const navigation = useNavigation();
    const isSaving = useRef(false);
    const settings = useSettings();
    const { getCellMarginDescription, getFontSizeDescription, getLanguageDescription, getMotionPreferenceDescription } =
        useSettingsOptionDescriptions();
    const { getCellMarginLabel, getFontSizeLabel, getLanguageLabel, getMotionPreferenceLabel } = useSettingsOptionLabels();

    const handleError = () => {
        isSaving.current = false;
        Alert(t`Settings`, t`Your change could not be saved. Please try again.`);
    };
    const selectSetting = (patch: Partial<Pick<SettingsType, 'cellMargin' | 'fontSize' | 'motionPreference' | 'language'>>) => {
        if (isSaving.current) {
            return;
        }
        isSaving.current = true;
        void updateSettings(patch).then(() => {
            isSaving.current = false;
            if (isDefined(patch.language)) {
                appRuntime.runFork(i18nActivateLanguage(patch.language).pipe(Effect.tapCause(logErrorCause)));
            }

            if (navigation.isFocused()) {
                router.back();
            }
        }, handleError);
    };

    if (setting === 'cell-margin') {
        return {
            description: t`Choose how much space appears between Sudoku cells`,
            items: CellMargin.map(cellMargin => ({
                description: getCellMarginDescription(cellMargin),
                isSelected: cellMargin === settings.cellMargin,
                label: getCellMarginLabel(cellMargin),
                onPress: () => selectSetting({ cellMargin }),
                testID: `${SettingsOptionSheetSelectors.Option}.${cellMargin}`
            })),
            title: t`Cell spacing`
        };
    }

    if (setting === 'font-size') {
        return {
            description: t`Choose how large board digits appear`,
            items: FontSizes.map(fontSize => ({
                description: getFontSizeDescription(fontSize),
                isSelected: fontSize === settings.fontSize,
                label: getFontSizeLabel(fontSize),
                onPress: () => selectSetting({ fontSize })
            })),
            title: t`Number size`
        };
    }

    if (setting === 'motion') {
        return {
            description: t`Choose how much the board and screens may animate`,
            items: MotionPreferences.map(motionPreference => ({
                description: getMotionPreferenceDescription(motionPreference),
                isSelected: motionPreference === settings.motionPreference,
                label: getMotionPreferenceLabel(motionPreference),
                onPress: () => selectSetting({ motionPreference })
            })),
            title: t`Animations`
        };
    }

    if (setting === 'language') {
        return {
            description: t`Choose the language used for menus and game text`,
            items: Languages.map(language => ({
                description: getLanguageDescription(language),
                isSelected: language === settings.language,
                label: getLanguageLabel(language),
                onPress: () => selectSetting({ language }),
                testID: `${SettingsOptionSheetSelectors.Option}.${language}`
            })),
            title: t`Language`
        };
    }

    return null;
};
