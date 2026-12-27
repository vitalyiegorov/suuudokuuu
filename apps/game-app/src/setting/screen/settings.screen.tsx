import { useLingui } from '@lingui/react/macro';
import { View } from 'react-native';

import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { SettingsAppFooter } from '../component/settings-app-footer.component.tsx';
import { SettingsBackupSection } from '../component/settings-backup-section.component.tsx';
import { SettingsDisplaySection } from '../component/settings-display-section.component.tsx';
import { SettingsFeedbackSection } from '../component/settings-feedback-section.component.tsx';
import { SettingsGameSection } from '../component/settings-game-section.component.tsx';
import { SettingsGuidanceSection } from '../component/settings-guidance-section.component.tsx';
import { SettingsScreenSelectorsEnum } from '../enum/settings-screen-selectors.enum.ts';
import { SettingsScreenStyles as styles } from '../style/settings-screen.style.ts';

export const SettingsScreen = () => {
    const { t } = useLingui();

    return (
        <CollapsibleChromePage
            contentContainerStyle={styles.scrollViewContent}
            testID={SettingsScreenSelectorsEnum.Root}
            title={t`Settings`}
        >
            <View style={styles.primaryColumn}>
                <SettingsGameSection />
                <SettingsDisplaySection />
                <SettingsFeedbackSection />
            </View>

            <View style={styles.secondaryColumn}>
                <SettingsGuidanceSection />
                <SettingsBackupSection />

                <SettingsAppFooter />
            </View>
        </CollapsibleChromePage>
    );
};
