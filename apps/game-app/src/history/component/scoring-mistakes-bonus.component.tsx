import { Plural, Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';
import { ScoringText } from './scoring-text.component.tsx';
import { ScoringValue } from './scoring-value.component.tsx';

export const ScoringMistakesBonus = () => {
    const { t } = useLingui();

    return (
        <ScoringSection title={t`Max mistakes bonus`}>
            <ScoringText>
                <Trans>Playing with fewer mistakes allowed gives you a score multiplier:</Trans>
            </ScoringText>
            <ScoringListItem>
                • <Trans>Relaxed</Trans> (<Trans>No limit</Trans>):{' '}
                <ScoringValue>×{defaultScoringConfig.maxMistakesCoefficients[99]}</ScoringValue>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Standard</Trans> (<Plural value={3} one="# mistake" other="# mistakes" />
                ): <ScoringValue>×{defaultScoringConfig.maxMistakesCoefficients[3]}</ScoringValue>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Hardcore</Trans> (<Plural value={0} one="# mistake" other="# mistakes" />
                ): <ScoringValue>×{defaultScoringConfig.maxMistakesCoefficients[0]}</ScoringValue>
            </ScoringListItem>
        </ScoringSection>
    );
};
