import { useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';
import { Text } from 'react-native';

import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';
import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import { ScoringListItem } from './scoring-list-item.component.tsx';

import type { DifficultyEnum } from '@suuudokuuu/generator';

interface Props {
    readonly difficulty: DifficultyEnum;
}

export const ScoringDifficultyItem = ({ difficulty }: Props) => {
    const { t } = useLingui();
    const coefficient = defaultScoringConfig.difficultyCoefficients[difficulty];

    return (
        <ScoringListItem>
            • {t(getDifficultyMessage(difficulty))}: <Text style={styles.value}>×{coefficient}</Text> ={' '}
            <Text style={styles.value}>{defaultScoringConfig.correctValue * coefficient}</Text>
        </ScoringListItem>
    );
};
