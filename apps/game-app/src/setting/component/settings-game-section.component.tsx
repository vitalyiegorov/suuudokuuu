import { useLingui } from '@lingui/react/macro';
import { AppSettingsDivider, AppSettingsSection } from '@suuudokuuu/ui';

import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { SettingsScreenSelectorsEnum } from '../enum/settings-screen-selectors.enum.ts';
import { useSettingsOptionLabels } from '../hook/use-settings-option-labels.hook.ts';

import { SettingsOptionLink } from './settings-option-link.component.tsx';
import { SettingsSwitch } from './settings-switch.component.tsx';

export const SettingsGameSection = () => {
    const { t } = useLingui();
    const { cellMargin, fontSize, language } = useSettings();
    const { getCellMarginLabel, getFontSizeLabel, getLanguageLabel } = useSettingsOptionLabels();

    return (
        <AppSettingsSection title={t`Game`}>
            <SettingsOptionLink
                description={t`Menus, settings, and game text`}
                href="/settings/language"
                title={t`Language`}
                value={getLanguageLabel(language)}
            />
            <AppSettingsDivider />
            <SettingsOptionLink
                description={t`Adjust the digits on the Sudoku board`}
                href="/settings/font-size"
                title={t`Number size`}
                value={getFontSizeLabel(fontSize)}
            />
            <AppSettingsDivider />
            <SettingsOptionLink
                description={t`Space between Sudoku cells`}
                href="/settings/cell-margin"
                testID={SettingsScreenSelectorsEnum.CellSpacingOption}
                title={t`Cell spacing`}
                value={getCellMarginLabel(cellMargin)}
            />
            <AppSettingsDivider />
            <SettingsSwitch
                description={t`Dim a completed digit in the numpad instead of removing it`}
                setting="keepExhaustedDigits"
                title={t`Keep completed digits`}
            />
        </AppSettingsSection>
    );
};
