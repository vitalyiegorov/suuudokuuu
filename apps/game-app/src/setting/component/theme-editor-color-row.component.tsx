import { useLingui } from '@lingui/react/macro';
import { AppSettingsRow } from '@suuudokuuu/ui';
import { use } from 'react';
import { Pressable, View } from 'react-native';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ThemeEditorColorRowStyles as styles } from '../style/theme-editor-color-row.style.ts';

import type { OnEventFn } from '@rnw-community/shared';

interface Props {
    readonly label: string;
    readonly onPress: OnEventFn;
    readonly testID?: string;
    readonly value: string;
}

export const ThemeEditorColorRow = ({ label, onPress, testID, value }: Props) => {
    const { theme } = use(ThemeContext);
    const { t } = useLingui();

    const swatchStyles = [styles.swatch, { backgroundColor: value, borderColor: theme.colors.surface.border }];
    const accessibilityValue = { text: value };
    const trailing = <View style={swatchStyles} />;

    return (
        <Pressable
            accessibilityHint={t`Opens a color picker for this token`}
            accessibilityLabel={label}
            accessibilityRole="button"
            accessibilityValue={accessibilityValue}
            onPress={onPress}
            style={styles.pressable}
            testID={testID}
        >
            <AppSettingsRow title={label} trailing={trailing} />
        </Pressable>
    );
};
