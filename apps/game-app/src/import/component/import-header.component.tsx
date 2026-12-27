import { useLingui } from '@lingui/react/macro';
import { useAppLayout } from '@suuudokuuu/ui';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { use } from 'react';
import { Pressable, View } from 'react-native';

import { i18nIsRightToLeftLocale } from '../../@generic/util/i18n-is-right-to-left-locale.util.ts';
import { Header } from '../../chrome/component/header.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ImportScreenSelectorsEnum } from '../enum/import-screen-selectors.enum.ts';
import { ImportHeaderStyles as styles } from '../style/import-header.style.ts';

import type { PressableStateCallbackType } from 'react-native';

const NarrowScreenWidthConstant = 360;

interface Props {
    readonly isResetVisible: boolean;
    readonly width: number;
    readonly onReset: () => void;
}

export const ImportHeader = ({ isResetVisible, width, onReset }: Props) => {
    const { i18n, t } = useLingui();
    const { theme } = use(ThemeContext);

    const isNarrowScreen = useAppLayout().width < NarrowScreenWidthConstant;
    const BackChevron = i18nIsRightToLeftLocale(i18n.locale) ? ChevronRight : ChevronLeft;
    const containerStyles = [styles.container, { width }];
    const getResetStyles = ({ pressed }: PressableStateCallbackType) => [styles.reset, pressed && styles.resetPressed];

    return (
        <View collapsable={false} style={containerStyles}>
            <View style={styles.resetSlot}>
                {isResetVisible ? (
                    <Pressable
                        accessibilityLabel={t`Back`}
                        accessibilityRole="button"
                        onPress={onReset}
                        style={getResetStyles}
                        testID={ImportScreenSelectorsEnum.ResetButton}
                    >
                        <BackChevron color={theme.colors.text.primary} size={28} strokeWidth={2.5} />
                    </Pressable>
                ) : null}
            </View>
            <Header
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                numberOfLines={1}
                style={styles.title(isNarrowScreen)}
                testID={ImportScreenSelectorsEnum.Title}
                text={t`Import a puzzle`}
            />
            <View style={styles.resetSlot} />
        </View>
    );
};
