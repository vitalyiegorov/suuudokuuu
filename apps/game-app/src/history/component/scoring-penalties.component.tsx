import { Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';
import { ScoringText } from './scoring-text.component.tsx';
import { ScoringValue } from './scoring-value.component.tsx';

export const ScoringPenalties = () => {
    const { t } = useLingui();

    return (
        <ScoringSection title={t`Penalties`}>
            <ScoringText>
                <Trans>Points are deducted for:</Trans>
            </ScoringText>
            <ScoringListItem>
                • <Trans>Time</Trans>: <ScoringValue>{defaultScoringConfig.elapsedCoefficient}</ScoringValue> <Trans>per second</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Mistakes</Trans>: <ScoringValue>{defaultScoringConfig.mistakesCoefficient}</ScoringValue>{' '}
                <Trans>per mistake</Trans>
            </ScoringListItem>
            <ScoringText>
                <Trans>Penalty formula</Trans>:{' '}
                <ScoringValue>
                    <Trans>score × coefficient × count</Trans>
                </ScoringValue>
            </ScoringText>
        </ScoringSection>
    );
};
