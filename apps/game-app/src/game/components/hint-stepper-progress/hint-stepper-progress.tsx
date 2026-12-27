import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { View } from 'react-native';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { useGameSnapshot } from '../../hooks/use-game-snapshot.hook.ts';
import { HintPanelShowAnswer } from '../hint-panel-show-answer/hint-panel-show-answer.tsx';
import { HintPanelSelectors } from '../hint-panel/hint-panel.selectors.ts';
import { HintPanelStyles as styles } from '../hint-panel/hint-panel.styles.ts';

export const HintStepperProgress = () => {
    const { t } = useLingui();
    const snapshot = useGameSnapshot();
    const isLastPage = snapshot.hintPageIndex >= snapshot.hintPageCount - 1;
    const currentStepNumber = snapshot.hintPageIndex + 1;
    const stepCount = snapshot.hintPageCount;
    const stepLabel = t`Step ${currentStepNumber} of ${stepCount}`;

    return (
        <View style={styles.stepperCenter}>
            <BlackText
                accessibilityLabel={stepLabel}
                maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                accessibilityLiveRegion="polite"
                numberOfLines={2}
                style={styles.stepperLabel}
                testID={HintPanelSelectors.Progress}
            >
                {stepLabel}
            </BlackText>
            {isLastPage ? null : <HintPanelShowAnswer />}
        </View>
    );
};
