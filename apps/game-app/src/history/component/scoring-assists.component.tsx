import { Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';
import { ScoringText } from './scoring-text.component.tsx';
import { ScoringValue } from './scoring-value.component.tsx';

export const ScoringAssists = () => {
    const { t } = useLingui();
    const minimumHintPenalty = defaultScoringConfig.correctMinValue;

    return (
        <ScoringSection title={t`Assists`}>
            <ScoringText>
                <Trans>An assist is charged once, as a fraction of one plain placement at your difficulty and mistake limit:</Trans>
            </ScoringText>
            <ScoringListItem>
                • <Trans>Each hint level you reveal</Trans>: <ScoringValue>×{defaultScoringConfig.hintCoefficient}</ScoringValue>{' '}
                <Trans>of one placement</Trans> (<Trans>minimum {minimumHintPenalty} points</Trans>)
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Undoing a placement</Trans>: <ScoringValue>×{defaultScoringConfig.undoCoefficient}</ScoringValue>{' '}
                <Trans>of one placement</Trans>
            </ScoringListItem>
            <ScoringText>
                <Trans>
                    Undo also returns the points that the undone placement earned, so replaying the same cell can never earn them twice. A
                    hint has up to four levels: the technique and region, the pattern cells, the full walkthrough, and placing the digit.
                    Each level is charged when you reveal it, so dismissing a hint keeps only the levels you already saw. Undoing a pencil
                    mark is always free.
                </Trans>
            </ScoringText>
            <ScoringText>
                <Trans>A direct Reveal costs one level only when you apply it.</Trans>
            </ScoringText>
        </ScoringSection>
    );
};
