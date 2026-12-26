import { useLingui } from '@lingui/react/macro';
import { useRouter } from 'expo-router';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { use } from 'react';
import { Pressable } from 'react-native';

import { i18nIsRightToLeftLocale } from '../../@generic/util/i18n-is-right-to-left-locale.util.ts';
import { HeaderBackButtonGlyphSize } from '../../chrome/constant/header-back-button-glyph-size.constant.ts';
import { HeaderBackButtonStyles } from '../../chrome/style/header-back-button.style.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ReplayActionsSelectorsEnum } from '../enum/replay-actions-selectors.enum.ts';

export const ReplayActions = () => {
    const { i18n, t } = useLingui();
    const { theme } = use(ThemeContext);
    const router = useRouter();

    const handleBack = () => (router.canGoBack() ? router.back() : router.replace('/history'));

    const BackChevron = i18nIsRightToLeftLocale(i18n.locale) ? ChevronRight : ChevronLeft;

    return (
        <Pressable
            accessibilityLabel={t`Back`}
            accessibilityRole="button"
            onPress={handleBack}
            style={HeaderBackButtonStyles.container}
            testID={ReplayActionsSelectorsEnum.BackButton}
        >
            <BackChevron color={theme.colors.text.primary} size={HeaderBackButtonGlyphSize} strokeWidth={2.5} />
        </Pressable>
    );
};
