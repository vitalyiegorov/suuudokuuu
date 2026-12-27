import { Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';
import { Text } from 'react-native';

import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';

export const ScoringCompletionBonuses = () => {
    const { t } = useLingui();

    return (
        <ScoringSection title={t`Completion bonuses`}>
            <Text style={styles.text}>
                <Trans>Extra points are awarded when your placement completes:</Trans>
            </Text>
            <ScoringListItem>
                • <Trans>Row</Trans>: <Text style={styles.value}>×{defaultScoringConfig.lastInRowCoefficientConstant}</Text>{' '}
                <Trans>of current score</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Column</Trans>: <Text style={styles.value}>×{defaultScoringConfig.lastInColCoefficientConstant}</Text>{' '}
                <Trans>of current score</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Box (3×3 cells)</Trans>: <Text style={styles.value}>×{defaultScoringConfig.lastInGroupCoefficientConstant}</Text>{' '}
                <Trans>of current score</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>All of a number (1-9)</Trans>: <Text style={styles.value}>×{defaultScoringConfig.lastValueCoefficient}</Text>{' '}
                <Trans>of current score</Trans>
            </ScoringListItem>
        </ScoringSection>
    );
};
