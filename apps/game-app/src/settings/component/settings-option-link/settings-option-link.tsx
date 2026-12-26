import { useLingui } from '@lingui/react/macro';
import { AppSettingsRow } from '@suuudokuuu/ui';
import { Link } from 'expo-router';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { use } from 'react';
import { Pressable, View } from 'react-native';

import { isNotEmptyString } from '@rnw-community/shared';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { i18nIsRightToLeftLocale } from '../../../@generic/utils/i18n-is-right-to-left-locale.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';

import { SettingsOptionLinkStyles as styles } from './settings-option-link.styles.ts';

import type { ComponentProps } from 'react';

interface Props {
    readonly description: string;
    readonly href: ComponentProps<typeof Link>['href'];
    readonly testID?: string;
    readonly title: string;
    readonly value: string;
}

export const SettingsOptionLink = ({ description, href, testID, title, value }: Props) => {
    const { theme } = use(ThemeContext);
    const { i18n, t } = useLingui();
    const DisclosureChevron = i18nIsRightToLeftLocale(i18n.locale) ? ChevronLeft : ChevronRight;

    const valueStyles = [styles.value, { color: theme.colors.text.hint }];
    const trailing = (
        <View style={styles.trailing}>
            <BlackText numberOfLines={1} style={valueStyles}>
                {value}
            </BlackText>
            <DisclosureChevron color={theme.colors.text.hint} size={18} />
        </View>
    );
    const accessibilityLabel = isNotEmptyString(description) ? `${title}, ${description}` : title;
    const accessibilityHint = t`Opens a picker to change this setting`;
    const accessibilityValue = { text: value };

    return (
        <Link asChild href={href}>
            <Pressable
                accessibilityHint={accessibilityHint}
                accessibilityLabel={accessibilityLabel}
                accessibilityRole="button"
                accessibilityValue={accessibilityValue}
                style={styles.pressable}
                testID={testID}
            >
                <AppSettingsRow description={description} title={title} trailing={trailing} />
            </Pressable>
        </Link>
    );
};
