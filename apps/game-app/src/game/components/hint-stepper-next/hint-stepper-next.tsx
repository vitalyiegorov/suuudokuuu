import { useLingui } from '@lingui/react/macro';
import { AppButton } from '@suuudokuuu/ui';
import { use } from 'react';

import { emptyFn } from '@rnw-community/shared';

import { GameContext } from '../../context/game.context.tsx';
import { useGameSnapshot } from '../../hooks/use-game-snapshot.hook.ts';
import { runCurrentRunCommand } from '../../utils/run-current-run-command.util.ts';
import { HintPanelSelectors } from '../hint-panel/hint-panel.selectors.ts';
import { HintPanelStyles as styles } from '../hint-panel/hint-panel.styles.ts';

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
            testID={HintPanelSelectors.NextButton}
            text={t`Next`}
            {...(snapshot.isNextPageCharged && { accessibilityHint: t`Reveals more of the hint` })}
        />
    );
};
