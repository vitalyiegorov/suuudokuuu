import { useLingui } from '@lingui/react/macro';
import { CellMargin, FontSizes, Languages, MotionPreferences } from '@suuudokuuu/progress';

import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { SettingsOptionSheetSelectorsEnum } from '../enum/settings-option-sheet-selectors.enum.ts';

import { useSelectSetting } from './use-select-setting.hook.ts';
import { useSettingsOptionDescriptions } from './use-settings-option-descriptions.hook.ts';
import { useSettingsOptionLabels } from './use-settings-option-labels.hook.ts';

import type { SettingsOptionSheetItemInterface } from '../interface/settings-option-sheet-item.interface.ts';

interface SettingsOptionSheetConfig {
    readonly description: string;
    readonly items: readonly SettingsOptionSheetItemInterface[];
    readonly title: string;
}

export const useSettingsOptionSheetConfig = (setting: string | null): SettingsOptionSheetConfig | null => {
    const { t } = useLingui();
    const settings = useSettings();
    const selectSetting = useSelectSetting();
    const { getCellMarginDescription, getFontSizeDescription, getLanguageDescription, getMotionPreferenceDescription } =
        useSettingsOptionDescriptions();
    const { getCellMarginLabel, getFontSizeLabel, getLanguageLabel, getMotionPreferenceLabel } = useSettingsOptionLabels();

    if (setting === 'cell-margin') {
        return {
            description: t`Choose how much space appears between Sudoku cells`,
            items: CellMargin.map(cellMargin => ({
                description: getCellMarginDescription(cellMargin),
                isSelected: cellMargin === settings.cellMargin,
                label: getCellMarginLabel(cellMargin),
                onPress: () => selectSetting({ cellMargin }),
                testID: `${SettingsOptionSheetSelectorsEnum.Option}.${cellMargin}`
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
                testID: `${SettingsOptionSheetSelectorsEnum.Option}.${language}`
            })),
            title: t`Language`
        };
    }

    return null;
};
