import { useLingui } from '@lingui/react/macro';
import { AppButton } from '@suuudokuuu/ui';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import { use } from 'react';
import { View } from 'react-native';

import { GlassIconButton } from '../../chrome/component/glass-icon-button.component.tsx';
import { StickyFooterBand } from '../../chrome/component/sticky-footer-band.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ThemeEditorScreenSelectorsEnum } from '../enum/theme-editor-screen-selectors.enum.ts';
import { ThemeEditorScreenStyles as styles } from '../style/theme-editor-screen.style.ts';

import type { OnEventFn } from '@rnw-community/shared';

interface Props {
    readonly onReset: OnEventFn;
    readonly onSave: OnEventFn;
}

export const ThemeEditorFooter = ({ onReset, onSave }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    return (
        <StickyFooterBand contentStyle={styles.footer}>
            <GlassIconButton accessibilityLabel={t`Reset`} onPress={onReset}>
                <RotateCcw color={theme.colors.surface.raisedText} />
            </GlassIconButton>
            <View style={styles.saveButton}>
                <AppButton onPress={onSave} size="large" testID={ThemeEditorScreenSelectorsEnum.SaveButton} text={t`Save`} />
            </View>
        </StickyFooterBand>
    );
};
