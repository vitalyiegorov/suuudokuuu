import { useLingui } from '@lingui/react/macro';
import LucideChevronLeft from 'lucide-react-native/icons/chevron-left';
import LucideChevronRight from 'lucide-react-native/icons/chevron-right';
import { use } from 'react';
import { View } from 'react-native';

import { isPositiveNumber } from '@rnw-community/shared';

import { AppIconButton } from '../../chrome/component/app-icon-button.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ReplayControlsSelectorsEnum } from '../enum/replay-controls-selectors.enum.ts';
import { ReplayControlsStyles as styles } from '../style/replay-controls.style.ts';

import type { EmptyFn } from '@rnw-community/shared';

interface Props {
    readonly currentStep: number;
    readonly onNextStep: EmptyFn;
    readonly onPrevStep: EmptyFn;
    readonly totalSteps: number;
}

export const ReplayStepNavigation = ({ currentStep, onNextStep, onPrevStep, totalSteps }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const canGoBack = isPositiveNumber(currentStep);
    const canGoForward = currentStep < totalSteps;
    const previousIconColor = canGoBack ? theme.colors.surface.raisedText : theme.colors.text.hint;
    const nextIconColor = canGoForward ? theme.colors.surface.raisedText : theme.colors.text.hint;
    const previousButtonStyles = [styles.navButton, !canGoBack && styles.disabledButton];
    const nextButtonStyles = [styles.navButton, !canGoForward && styles.disabledButton];

    return (
        <View style={styles.controlsRow}>
            <AppIconButton
                accessibilityLabel={t`Previous move`}
                disabled={!canGoBack}
                onPress={onPrevStep}
                style={previousButtonStyles}
                testID={ReplayControlsSelectorsEnum.PreviousButton}
                variant="inverted"
            >
                <LucideChevronLeft color={previousIconColor} size={26} />
            </AppIconButton>

            <AppIconButton
                accessibilityLabel={t`Next move`}
                disabled={!canGoForward}
                onPress={onNextStep}
                style={nextButtonStyles}
                testID={ReplayControlsSelectorsEnum.NextButton}
                variant="inverted"
            >
                <LucideChevronRight color={nextIconColor} size={26} />
            </AppIconButton>
        </View>
    );
};
