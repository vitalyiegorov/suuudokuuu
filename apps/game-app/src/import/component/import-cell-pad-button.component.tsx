import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { Pressable, Text, View } from 'react-native';

import { ImportScreenSelectorsEnum } from '../enum/import-screen-selectors.enum.ts';
import { ImportCellPadStyles as styles } from '../style/import-cell-pad.style.ts';

import type { PressableStateCallbackType } from 'react-native';

interface Props {
    readonly value: number;
    readonly isDisabled: boolean;
    readonly onInput: (value: number) => void;
}

export const ImportCellPadButton = ({ value, isDisabled, onInput }: Props) => {
    const handlePress = () => onInput(value);

    const edgeStyle = value % 5 === 1 ? styles.firstButton : value % 5 === 0 && styles.lastButton;

    const getButtonStyles = ({ pressed }: PressableStateCallbackType) => [styles.button, edgeStyle, pressed && styles.pressed];

    return (
        <Pressable
            disabled={isDisabled}
            onPress={handlePress}
            accessibilityRole="button"
            style={getButtonStyles}
            testID={`${ImportScreenSelectorsEnum.PadValue}.${value}`}
        >
            <View pointerEvents="none" style={styles.surface}>
                <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={styles.label}>
                    {String(value)}
                </Text>
            </View>
        </Pressable>
    );
};
