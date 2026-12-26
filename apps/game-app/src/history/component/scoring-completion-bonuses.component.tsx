import { Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';
import { ScoringText } from './scoring-text.component.tsx';
import { ScoringValue } from './scoring-value.component.tsx';

export const ScoringCompletionBonuses = () => {
    const { t } = useLingui();

    return (
        <ScoringSection title={t`Completion bonuses`}>
            <ScoringText>
                <Trans>Extra points are awarded when your placement completes:</Trans>
            </ScoringText>
            <ScoringListItem>
                • <Trans>Row</Trans>: <ScoringValue>×{defaultScoringConfig.lastInRowCoefficientConstant}</ScoringValue>{' '}
                <Trans>of current score</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Column</Trans>: <ScoringValue>×{defaultScoringConfig.lastInColCoefficientConstant}</ScoringValue>{' '}
                <Trans>of current score</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Box (3×3 cells)</Trans>: <ScoringValue>×{defaultScoringConfig.lastInGroupCoefficientConstant}</ScoringValue>{' '}
                <Trans>of current score</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>All of a number (1-9)</Trans>: <ScoringValue>×{defaultScoringConfig.lastValueCoefficient}</ScoringValue>{' '}
                <Trans>of current score</Trans>
            </ScoringListItem>
        </ScoringSection>
    );
};
