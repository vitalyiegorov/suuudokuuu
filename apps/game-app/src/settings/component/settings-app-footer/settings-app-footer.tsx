import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from 'expo-router';
import { use } from 'react';
import { Pressable, View } from 'react-native';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { UkraineFlagIcon } from '../../../@generic/components/ukraine-flag-icon/ukraine-flag-icon.tsx';
import { donationLinkConstant } from '../../../@generic/constant/donation-link.constant.ts';
import { getBrand } from '../../../@generic/util/get-brand.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.ts';

import { SettingsAppFooterSelectors } from './settings-app-footer.selectors.ts';
import { SettingsAppFooterStyles as styles } from './settings-app-footer.styles.ts';

interface Props {
    readonly version: string;
}

export const SettingsAppFooter = ({ version }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const { appName } = getBrand();
    const versionLabel = t`${appName} · v${version}`;
    const supportTextStyles = [styles.supportText, { color: theme.colors.surface.raisedText }];
    const actionTextStyles = [styles.actionText, { color: theme.colors.surface.subtleText }];
    const versionStyles = [styles.version, { color: theme.colors.text.hint }];

    return (
        <View style={styles.container}>
            <Link asChild href={donationLinkConstant} testID={SettingsAppFooterSelectors.SupportUkraineLink}>
                <Pressable
                    accessibilityLabel={t`Support Ukraine`}
                    accessibilityRole="link"
                    style={styles.supportButton}
                    testID={SettingsAppFooterSelectors.SupportUkraineLink}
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
                    testID={SettingsAppFooterSelectors.ReportBugLink}
                >
                    <Pressable accessibilityRole="link" style={styles.action} testID={SettingsAppFooterSelectors.ReportBugLink}>
                        <BlackText numberOfLines={1} style={actionTextStyles}>
                            <Trans>Report a bug</Trans>
                        </BlackText>
                    </Pressable>
                </Link>

                <Link asChild href="/privacy-policy" testID={SettingsAppFooterSelectors.PrivacyPolicyLink}>
                    <Pressable accessibilityRole="link" style={styles.action} testID={SettingsAppFooterSelectors.PrivacyPolicyLink}>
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
