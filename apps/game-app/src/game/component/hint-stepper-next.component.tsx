import { useLingui } from '@lingui/react/macro';
import { AppButton } from '@suuudokuuu/ui';
import { use } from 'react';

import { emptyFn } from '@rnw-community/shared';

import { GameContext } from '../context/game.context.ts';
import { HintPanelSelectorsEnum } from '../enum/hint-panel-selectors.enum.ts';
import { useGameSnapshot } from '../hook/use-game-snapshot.hook.ts';
import { HintStepperStyles as styles } from '../style/hint-stepper.style.ts';
import { runCurrentRunCommand } from '../util/run-current-run-command.util.ts';

export const HintStepperNext = () => {
    const { t } = useLingui();
    const { engine } = use(GameContext);
    const snapshot = useGameSnapshot();

    const handleNext = () => {
        if (engine.hintNext()) {
            void runCurrentRunCommand(currentRunService => currentRunService.revealHintLevel).catch(emptyFn);
        }
    };

    return (
        <AppButton
            accessibilityRole="button"
            onPress={handleNext}
            size="compact"
            style={styles.stepperButton}
            testID={HintPanelSelectorsEnum.NextButton}
            text={t`Next`}
            {...(snapshot.isNextPageCharged && { accessibilityHint: t`Reveals more of the hint` })}
        />
    );
};
