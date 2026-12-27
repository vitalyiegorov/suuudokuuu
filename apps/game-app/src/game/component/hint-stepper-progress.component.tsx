import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { View } from 'react-native';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { HintPanelSelectorsEnum } from '../enum/hint-panel-selectors.enum.ts';
import { useGameSnapshot } from '../hook/use-game-snapshot.hook.ts';
import { HintStepperStyles as styles } from '../style/hint-stepper.style.ts';

import { HintPanelShowAnswer } from './hint-panel-show-answer.component.tsx';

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
                testID={HintPanelSelectorsEnum.Progress}
            >
                {stepLabel}
            </BlackText>
            {isLastPage ? null : <HintPanelShowAnswer />}
        </View>
    );
};
