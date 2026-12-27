import { View, useWindowDimensions } from 'react-native';

import { useGameSnapshot } from '../../hooks/use-game-snapshot.hook.ts';
import { HintPanelApplyButton } from '../hint-panel-apply-button/hint-panel-apply-button.tsx';
import { HintPanelSelectors } from '../hint-panel/hint-panel.selectors.ts';
import { HintPanelStyles as styles } from '../hint-panel/hint-panel.styles.ts';
import { HintStepperBack } from '../hint-stepper-back/hint-stepper-back.tsx';
import { HintStepperNext } from '../hint-stepper-next/hint-stepper-next.tsx';
import { HintStepperProgress } from '../hint-stepper-progress/hint-stepper-progress.tsx';

export const HintStepper = () => {
    const snapshot = useGameSnapshot();
    const { fontScale } = useWindowDimensions();

    const isLastPage = snapshot.hintPageIndex >= snapshot.hintPageCount - 1;
    const isLargeText = fontScale > 1;

    return (
        <View style={styles.actions} testID={HintPanelSelectors.FOOTER}>
            {isLargeText ? <HintStepperProgress /> : null}
            <View style={styles.stepperControls}>
                <HintStepperBack />
                {isLargeText ? null : <HintStepperProgress />}
                {isLastPage ? <HintPanelApplyButton style={styles.stepperButton} /> : <HintStepperNext />}
            </View>
        </View>
    );
};
