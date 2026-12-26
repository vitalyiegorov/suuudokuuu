import { Trans, useLingui } from '@lingui/react/macro';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';

export const ScoringTips = () => {
    const { t } = useLingui();

    return (
        <ScoringSection title={t`Tips for high scores`}>
            <ScoringListItem>
                • <Trans>Play on higher difficulties for bigger multipliers</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Complete rows, columns, and boxes for huge bonuses</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Be fast to minimize time penalties</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Avoid mistakes - they cost you points!</Trans>
            </ScoringListItem>
        </ScoringSection>
    );
};
