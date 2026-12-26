import { useLingui } from '@lingui/react/macro';
import { AppSettingsDivider, AppSettingsSection } from '@suuudokuuu/ui';
import Constants from 'expo-constants';
import { View } from 'react-native';

import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { SettingsAppFooter } from '../component/settings-app-footer.component.tsx';
import { SettingsBackupSection } from '../component/settings-backup-section.component.tsx';
import { SettingsFeedbackSection } from '../component/settings-feedback-section.component.tsx';
import { SettingsGuidanceSection } from '../component/settings-guidance-section.component.tsx';
import { SettingsOptionLink } from '../component/settings-option-link.component.tsx';
import { SettingsSwitch } from '../component/settings-switch.component.tsx';
import { SettingsScreenSelectors } from '../enum/settings-screen-selectors.enum.ts';
import { useSettingsOptionLabels } from '../hook/use-settings-option-labels.hook.ts';
import { SettingsScreenStyles as styles } from '../style/settings-screen.style.ts';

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
