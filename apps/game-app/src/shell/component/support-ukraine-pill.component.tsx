import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from 'expo-router';
import { use } from 'react';
import { Pressable } from 'react-native';

import { donationLinkConstant } from '../../@generic/constant/donation-link.constant.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { UkraineFlagIcon } from '../../chrome/component/ukraine-flag-icon.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { SupportUkrainePillStyles as styles } from '../style/support-ukraine-pill.style.ts';

export const SupportUkrainePill = () => {
    const { theme } = use(ThemeContext);
    const { t } = useLingui();
    const textStyles = [styles.text, { color: theme.colors.text.primary }];

    return (
        <Link asChild href={donationLinkConstant}>
            <Pressable accessibilityLabel={t`Support Ukraine`} accessibilityRole="link" style={styles.container}>
                <BlackText numberOfLines={1} style={textStyles}>
                    <Trans>Support</Trans>
                </BlackText>
                <UkraineFlagIcon />
            </Pressable>
        </Link>
    );
};
