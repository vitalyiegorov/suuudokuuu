import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { type ReactNode, use } from 'react';
import { Text, View } from 'react-native';

import { Header } from '../../../chrome/component/header.component.tsx';
import { ThemeContext } from '../../../theme/context/theme.context.ts';

import { GameResultHeroStyles as styles } from './game-result-hero.styles.ts';

interface Props {
    readonly children?: ReactNode;
    readonly descriptorText: string;
    readonly icon: ReactNode;
    readonly titleText: string;
}

export const GameResultHero = ({ children, descriptorText, icon, titleText }: Props) => {
    const { theme } = use(ThemeContext);
    const descriptorPillStyles = [styles.descriptorPill, { borderColor: theme.colors.surface.border }];
    const descriptorTextStyles = [styles.descriptorText, { color: theme.colors.text.primary }];

    return (
        <View style={styles.container}>
            {icon}

            <Header maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={styles.title} text={titleText} />

            <View style={styles.descriptorRow}>
                <View style={descriptorPillStyles}>
                    <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} numberOfLines={1} style={descriptorTextStyles}>
                        {descriptorText}
                    </Text>
                </View>
            </View>

            {children}
        </View>
    );
};
