import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import LucidePause from 'lucide-react-native/icons/pause';
import { use } from 'react';
import { View } from 'react-native';

import { BlackText } from '../../../../@generic/components/black-text/black-text.tsx';
import { Header } from '../../../../@generic/components/header/header.tsx';
import { ThemeContext } from '../../../../theme/context/theme.context.tsx';

import { PauseScreenHeaderStyles as styles } from './pause-screen-header.styles.ts';

const MEDALLION_ICON_SIZE = 34;

interface Props {
    readonly detailsText: string;
    readonly testID?: string;
}

export const PauseScreenHeader = ({ detailsText, testID }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const medallionStyles = [styles.medallion, { backgroundColor: theme.colors.ink }];
    const chipStyles = [styles.chip, { backgroundColor: theme.colors.ink }];
    const chipTextStyles = [styles.chipText, { color: theme.colors.inkText }];

    return (
        <View style={styles.header}>
            <View style={medallionStyles}>
                <LucidePause color={theme.colors.inkText} size={MEDALLION_ICON_SIZE} strokeWidth={2.6} />
            </View>

            <Header maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={styles.title} text={t`Paused`} />

            <View style={chipStyles}>
                <BlackText
                    maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                    numberOfLines={1}
                    style={chipTextStyles}
                    testID={testID}
                >
                    {detailsText}
                </BlackText>
            </View>
        </View>
    );
};
