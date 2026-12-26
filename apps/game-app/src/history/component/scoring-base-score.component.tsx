import { Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';

import { Difficulties } from '../../@generic/constant/difficulties.constant.ts';

import { ScoringDifficultyItem } from './scoring-difficulty-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';
import { ScoringText } from './scoring-text.component.tsx';
import { ScoringValue } from './scoring-value.component.tsx';

export const ScoringBaseScore = () => {
    const { t } = useLingui();

    return (
        <ScoringSection title={t`Base score`}>
            <ScoringText>
                <Trans>Each correct placement starts with a base value:</Trans>{' '}
                <ScoringValue>{defaultScoringConfig.correctValue}</ScoringValue>
            </ScoringText>
            <ScoringText>
                <Trans>This value is multiplied by the difficulty coefficient:</Trans>
            </ScoringText>
            {Difficulties.map(difficulty => (
                <ScoringDifficultyItem difficulty={difficulty} key={difficulty} />
            ))}
        </ScoringSection>
    );
};
