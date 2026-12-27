import { View, useWindowDimensions } from 'react-native';

import { HintPanelSelectorsEnum } from '../enum/hint-panel-selectors.enum.ts';
import { useGameSnapshot } from '../hook/use-game-snapshot.hook.ts';
import { HintPanelStyles as panelStyles } from '../style/hint-panel.style.ts';
import { HintStepperStyles as styles } from '../style/hint-stepper.style.ts';

import { HintPanelApplyButton } from './hint-panel-apply-button.component.tsx';
import { HintStepperBack } from './hint-stepper-back.component.tsx';
import { HintStepperNext } from './hint-stepper-next.component.tsx';
import { HintStepperProgress } from './hint-stepper-progress.component.tsx';

export const HintStepper = () => {
    const snapshot = useGameSnapshot();
    const { fontScale } = useWindowDimensions();

    const isLastPage = snapshot.hintPageIndex >= snapshot.hintPageCount - 1;
    const isLargeText = fontScale > 1;

    return (
        <View style={panelStyles.actions} testID={HintPanelSelectorsEnum.FOOTER}>
            {isLargeText ? <HintStepperProgress /> : null}
            <View style={styles.stepperControls}>
                <HintStepperBack />
                {isLargeText ? null : <HintStepperProgress />}
                {isLastPage ? <HintPanelApplyButton style={styles.stepperButton} /> : <HintStepperNext />}
            </View>
        </View>
    );
};
