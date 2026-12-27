import { useLingui } from '@lingui/react/macro';
import { AppButton } from '@suuudokuuu/ui';
import { use } from 'react';

import { GameContext } from '../context/game.context.ts';
import { HintPanelSelectorsEnum } from '../enum/hint-panel-selectors.enum.ts';
import { useGameSnapshot } from '../hook/use-game-snapshot.hook.ts';
import { HintStepperStyles as styles } from '../style/hint-stepper.style.ts';

export const HintStepperBack = () => {
    const { t } = useLingui();
    const { engine } = use(GameContext);
    const snapshot = useGameSnapshot();

    const isFirstPage = snapshot.hintPageIndex === 0;
    const buttonStyles = [styles.stepperButton, isFirstPage && styles.disabledButton];

    const handleBack = () => {
        engine.hintBack();
    };

    return (
        <AppButton
            accessibilityRole="button"
            disabled={isFirstPage}
            onPress={handleBack}
            size="compact"
            style={buttonStyles}
            testID={HintPanelSelectorsEnum.BackButton}
            text={t`Back`}
            variant="ghost"
        />
    );
};
