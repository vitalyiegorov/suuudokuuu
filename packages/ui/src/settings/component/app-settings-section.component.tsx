import { MaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { Text, View } from 'react-native';

import { AppSettingsSectionStyles as styles } from '../style/app-settings-section.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly title: string;
}

export const AppSettingsSection = ({ children, title }: Props) => (
    <View style={styles.section}>
        <Text maxFontSizeMultiplier={MaxFontSizeMultiplierConstant} style={styles.title}>
            {title}
        </Text>

        <View style={styles.group}>{children}</View>
    </View>
);
