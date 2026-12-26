import { useLingui } from '@lingui/react/macro';
import { StepScriptStepKindEnum } from '@suuudokuuu/field-core';
import { ForcingOutcomeKindEnum } from '@suuudokuuu/techniques';
import { use } from 'react';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { gameGetCellName } from '../../utils/game-get-cell-name.util.ts';
import { HintStepNarrationSelectors } from '../hint-step-narration/hint-step-narration.selectors.ts';
import { HintStepNarrationStyles as styles } from '../hint-step-narration/hint-step-narration.styles.ts';

import type { StepScriptBranchStepInterface, StepScriptChainStepInterface } from '@suuudokuuu/field-core';

interface Props {
    readonly step: StepScriptBranchStepInterface | StepScriptChainStepInterface;
    readonly narrationText: string;
    readonly revealedImplicationCount: number;
}

export const HintChainSentence = ({ step, narrationText, revealedImplicationCount }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const narrationStyles = [styles.narration, { color: theme.colors.surface.raisedText }];
    let sentence = t`At least one end of this chain must be true.`;

    if (step.kind === StepScriptStepKindEnum.SHOW_BRANCH) {
        const { assumption, implications, outcome } = step.branch;
        const { value } = assumption;
        const cell = gameGetCellName(assumption.cell);
        const isContradiction =
            revealedImplicationCount >= implications.length &&
            outcome.kind !== ForcingOutcomeKindEnum.COMMON_PLACEMENT &&
            outcome.kind !== ForcingOutcomeKindEnum.COMMON_ELIMINATIONS;

        sentence = isContradiction
            ? t`Contradiction, so ${cell} is not ${value}.`
            : t`If ${cell} were ${value}, these cells would be forced in turn.`;
    }

    return (
        <BlackText
            accessibilityLabel={narrationText}
            accessibilityLiveRegion="polite"
            style={narrationStyles}
            testID={HintStepNarrationSelectors.Narration}
        >
            {sentence}
        </BlackText>
    );
};
