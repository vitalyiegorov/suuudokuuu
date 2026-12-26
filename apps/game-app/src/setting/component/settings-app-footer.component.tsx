import { Trans, useLingui } from '@lingui/react/macro';
import Constants from 'expo-constants';
import { Link } from 'expo-router';
import { use } from 'react';
import { Pressable, View } from 'react-native';

import { donationLinkConstant } from '../../@generic/constant/donation-link.constant.ts';
import { getBrand } from '../../@generic/util/get-brand.util.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { UkraineFlagIcon } from '../../chrome/component/ukraine-flag-icon.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { SettingsAppFooterSelectorsEnum } from '../enum/settings-app-footer-selectors.enum.ts';
import { SettingsAppFooterStyles as styles } from '../style/settings-app-footer.style.ts';

export const SettingsAppFooter = () => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const { appName } = getBrand();
    const version = Constants.expoConfig?.version ?? t`Unknown`;
    const versionLabel = t`${appName} · v${version}`;
    const supportTextStyles = [styles.supportText, { color: theme.colors.surface.raisedText }];
    const actionTextStyles = [styles.actionText, { color: theme.colors.surface.subtleText }];
    const versionStyles = [styles.version, { color: theme.colors.text.hint }];

    return (
        <View style={styles.container}>
            <Link asChild href={donationLinkConstant} testID={SettingsAppFooterSelectorsEnum.SupportUkraineLink}>
                <Pressable
                    accessibilityLabel={t`Support Ukraine`}
                    accessibilityRole="link"
                    style={styles.supportButton}
                    testID={SettingsAppFooterSelectorsEnum.SupportUkraineLink}
                >
                    <BlackText numberOfLines={1} style={supportTextStyles}>
                        <Trans>Support Ukraine</Trans>
                    </BlackText>
                    <UkraineFlagIcon />
                </Pressable>
            </Link>

            <View style={styles.actions}>
                <Link
                    asChild
                    href="https://github.com/vitalyiegorov/suuudokuuu/issues/new"
                    testID={SettingsAppFooterSelectorsEnum.ReportBugLink}
                >
                    <Pressable accessibilityRole="link" style={styles.action} testID={SettingsAppFooterSelectorsEnum.ReportBugLink}>
                        <BlackText numberOfLines={1} style={actionTextStyles}>
                            <Trans>Report a bug</Trans>
                        </BlackText>
                    </Pressable>
                </Link>

                <Link asChild href="/privacy-policy" testID={SettingsAppFooterSelectorsEnum.PrivacyPolicyLink}>
                    <Pressable accessibilityRole="link" style={styles.action} testID={SettingsAppFooterSelectorsEnum.PrivacyPolicyLink}>
                        <BlackText numberOfLines={1} style={actionTextStyles}>
                            <Trans>Privacy policy</Trans>
                        </BlackText>
                    </Pressable>
                </Link>
            </View>

            <BlackText numberOfLines={1} style={versionStyles}>
                {versionLabel}
            </BlackText>
        </View>
    );
};
