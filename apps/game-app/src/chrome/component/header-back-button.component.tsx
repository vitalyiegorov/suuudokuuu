import { useLingui } from '@lingui/react/macro';
import { useRouter } from 'expo-router';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { use } from 'react';
import { Pressable } from 'react-native';

import { HomeHrefConstant } from '../../@generic/constant/home-href.constant.ts';
import { i18nIsRightToLeftLocale } from '../../@generic/util/i18n-is-right-to-left-locale.util.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { HeaderBackButtonGlyphSize } from '../constant/header-back-button-glyph-size.constant.ts';
import { HeaderBackButtonSelectorsEnum } from '../enum/header-back-button-selectors.enum.ts';
import { HeaderBackButtonStyles as styles } from '../style/header-back-button.style.ts';

export const HeaderBackButton = () => {
    const { i18n, t } = useLingui();
    const router = useRouter();
    const { theme } = use(ThemeContext);

    const handlePress = () => {
        if (router.canGoBack()) {
            router.back();

            return;
        }

        router.replace(HomeHrefConstant);
    };

    const BackChevron = i18nIsRightToLeftLocale(i18n.locale) ? ChevronRight : ChevronLeft;

    return (
        <Pressable
            accessibilityLabel={t`Back`}
            accessibilityRole="button"
            onPress={handlePress}
            style={styles.container}
            testID={HeaderBackButtonSelectorsEnum.Root}
        >
            <BackChevron color={theme.colors.text.primary} size={HeaderBackButtonGlyphSize} strokeWidth={2.5} />
        </Pressable>
    );
};
