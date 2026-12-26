import { MaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { Text, View } from 'react-native';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { AppSettingsRowStyles as styles } from '../style/app-settings-row.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly description?: string | undefined;
    readonly title: string;
    readonly trailing?: ReactNode;
}

export const AppSettingsRow = ({ description, title, trailing }: Props) => (
    <View style={styles.row}>
        <View style={styles.content}>
            <Text maxFontSizeMultiplier={MaxFontSizeMultiplierConstant} style={styles.title}>
                {title}
            </Text>

            {isNotEmptyString(description) && (
                <Text maxFontSizeMultiplier={MaxFontSizeMultiplierConstant} style={styles.description}>
                    {description}
                </Text>
            )}
        </View>

        {isDefined(trailing) && <View style={styles.trailing}>{trailing}</View>}
    </View>
);
