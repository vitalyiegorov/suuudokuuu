import { useLingui } from '@lingui/react/macro';
import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { AppButton } from '@suuudokuuu/ui';
import { View } from 'react-native';

import { ThemeEditorScreenStyles as styles } from '../style/theme-editor-screen.style.ts';

import type { OnEventFn } from '@rnw-community/shared';

interface Props {
    readonly onChange: OnEventFn<ColorSchemaEnum>;
    readonly variant: ColorSchemaEnum;
}

export const ThemeEditorVariantSwitch = ({ onChange, variant }: Props) => {
    const { t } = useLingui();

    const handleSelectLight = () => onChange(ColorSchemaEnum.Light);
    const handleSelectDark = () => onChange(ColorSchemaEnum.Dark);

    const lightButtonVariant = variant === ColorSchemaEnum.Light ? 'primary' : 'secondary';
    const darkButtonVariant = variant === ColorSchemaEnum.Dark ? 'primary' : 'secondary';

    return (
        <View style={styles.variantRow}>
            <AppButton
                onPress={handleSelectLight}
                size="compact"
                style={styles.variantButton}
                text={t`Light`}
                variant={lightButtonVariant}
            />
            <AppButton onPress={handleSelectDark} size="compact" style={styles.variantButton} text={t`Dark`} variant={darkButtonVariant} />
        </View>
    );
};
