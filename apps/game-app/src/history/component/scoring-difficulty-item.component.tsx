import { useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';

import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringValue } from './scoring-value.component.tsx';

import type { DifficultyEnum } from '@suuudokuuu/generator';

interface Props {
    readonly difficulty: DifficultyEnum;
}

export const ScoringDifficultyItem = ({ difficulty }: Props) => {
    const { t } = useLingui();
    const coefficient = defaultScoringConfig.difficultyCoefficients[difficulty];

    return (
        <ScoringListItem>
            • {t(getDifficultyMessage(difficulty))}: <ScoringValue>×{coefficient}</ScoringValue> ={' '}
            <ScoringValue>{defaultScoringConfig.correctValue * coefficient}</ScoringValue>
        </ScoringListItem>
    );
};
