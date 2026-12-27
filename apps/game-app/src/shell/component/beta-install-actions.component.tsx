import { useLingui } from '@lingui/react/macro';
import * as Linking from 'expo-linking';
import LucideDownload from 'lucide-react-native/icons/download';
import { Alert, View } from 'react-native';

import { AppLinkButton } from '../../chrome/component/app-link-button.component.tsx';
import { BetaScreenSelectorsEnum } from '../enum/beta-screen-selectors.enum.ts';
import { BetaInstallActionsStyles as styles } from '../style/beta-install-actions.style.ts';

const BetaIosInstallUrl = 'itms-services://?action=download-manifest&url=https%3A%2F%2Fwww.suuudokuuu.com%2Fota%2Fmanifest.plist';
const BetaAndroidInstallUrl = 'https://www.suuudokuuu.com/api/beta/apk';

export const BetaInstallActions = () => {
    const { t } = useLingui();

    const handleOpenError = () => {
        Alert.alert(t`Unable to start installation`, t`The install link could not be opened. Check your browser settings and try again.`);
    };
    const handleIosPress = () => {
        Linking.openURL(BetaIosInstallUrl).catch(handleOpenError);
    };
    const handleAndroidPress = () => {
        Linking.openURL(BetaAndroidInstallUrl).catch(handleOpenError);
    };

    return (
        <View style={styles.container}>
            <AppLinkButton
                accessibilityHint={t`Opens the registered-device installation prompt`}
                accessibilityLabel={t`Install the iOS development build`}
                accessibilityRole="link"
                icon={LucideDownload}
                onPress={handleIosPress}
                style={styles.button}
                testID={BetaScreenSelectorsEnum.IosInstallButton}
                text={t`Install on iOS`}
            />
            <AppLinkButton
                accessibilityHint={t`Downloads the Android development APK`}
                accessibilityLabel={t`Download the Android development build`}
                accessibilityRole="link"
                icon={LucideDownload}
                onPress={handleAndroidPress}
                style={styles.button}
                testID={BetaScreenSelectorsEnum.AndroidInstallButton}
                text={t`Download for Android`}
                variant="secondary"
            />
        </View>
    );
};
