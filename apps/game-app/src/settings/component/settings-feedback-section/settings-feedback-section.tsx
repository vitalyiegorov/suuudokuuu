import { useLingui } from '@lingui/react/macro';
import { AppSettingsDivider, AppSettingsSection } from '@suuudokuuu/ui';

import { SettingsScreenSelectors } from '../../../screens/components/settings-screen/settings-screen.selectors.ts';
import { SettingsSwitch } from '../settings-switch/settings-switch.tsx';

export const SettingsFeedbackSection = () => {
    const { t } = useLingui();

    return (
        <AppSettingsSection title={t`Feedback`}>
            <SettingsSwitch description={t`Show elapsed time while you play`} setting="hasTimer" title={t`Timer`} />
            <AppSettingsDivider />
            <SettingsSwitch description={t`Vibrate on taps and game actions`} setting="hasVibration" title={t`Vibration`} />
            <AppSettingsDivider />
            <SettingsSwitch
                description={t`Hide the score and finish with a calm summary instead`}
                setting="calmMode"
                testID={SettingsScreenSelectors.CalmModeSwitch}
                title={t`Calm play`}
            />
        </AppSettingsSection>
    );
};
