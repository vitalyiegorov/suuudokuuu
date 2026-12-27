import { useLingui } from '@lingui/react/macro';
import { AppSettingsDivider, AppSettingsSection } from '@suuudokuuu/ui';
import Constants from 'expo-constants';
import { View } from 'react-native';

import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page.tsx';
import { SettingsAppFooter } from '../../../settings/component/settings-app-footer/settings-app-footer.tsx';
import { SettingsBackupSection } from '../../../settings/component/settings-backup-section/settings-backup-section.tsx';
import { SettingsFeedbackSection } from '../../../settings/component/settings-feedback-section/settings-feedback-section.tsx';
import { SettingsGuidanceSection } from '../../../settings/component/settings-guidance-section/settings-guidance-section.tsx';
import { SettingsOptionLink } from '../../../settings/component/settings-option-link/settings-option-link.tsx';
import { SettingsSwitch } from '../../../settings/component/settings-switch/settings-switch.tsx';
import { useSettingsOptionLabels } from '../../../settings/hooks/use-settings-option-labels.hook.ts';
import { useSettings } from '../../../settings/query/use-settings.query.ts';

import { SettingsScreenSelectors } from './settings-screen.selectors.ts';
import { SettingsScreenStyles as styles } from './settings-screen.styles.ts';

export const SettingsScreen = () => {
    const { t } = useLingui();
    const { cellMargin, fontSize, language, motionPreference, theme } = useSettings();
    const { getCellMarginLabel, getFontSizeLabel, getLanguageLabel, getMotionPreferenceLabel, getThemeLabel } = useSettingsOptionLabels();
    const version = Constants.expoConfig?.version ?? t`Unknown`;

    return (
        <CollapsibleChromePage contentContainerStyle={styles.scrollViewContent} testID={SettingsScreenSelectors.Root} title={t`Settings`}>
            <View style={styles.primaryColumn}>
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
                        testID={SettingsScreenSelectors.CellSpacingOption}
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
                <AppSettingsSection title={t`Display`}>
                    <SettingsOptionLink
                        description={t`Board colors and screen appearance`}
                        href="/settings/themes"
                        testID={SettingsScreenSelectors.ThemeOption}
                        title={t`Theme`}
                        value={getThemeLabel(theme)}
                    />
                    <AppSettingsDivider />
                    <SettingsSwitch
                        description={t`Use a dark color scheme`}
                        setting="isDarkColorSchema"
                        testID={SettingsScreenSelectors.DarkModeSwitch}
                        title={t`Dark mode`}
                    />
                    <AppSettingsDivider />
                    <SettingsSwitch
                        description={t`Move the landscape controls panel to the left of the board`}
                        setting="isLeftHanded"
                        title={t`Left-handed layout`}
                    />
                    <AppSettingsDivider />
                    <SettingsOptionLink
                        description={t`How much the board and screens may move`}
                        href="/settings/motion"
                        testID={SettingsScreenSelectors.MotionOption}
                        title={t`Animations`}
                        value={getMotionPreferenceLabel(motionPreference)}
                    />
                </AppSettingsSection>
                <SettingsFeedbackSection />
            </View>

            <View style={styles.secondaryColumn}>
                <SettingsGuidanceSection />
                <SettingsBackupSection />

                <SettingsAppFooter version={version} />
            </View>
        </CollapsibleChromePage>
    );
};
