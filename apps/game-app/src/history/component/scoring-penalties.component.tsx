import { Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';
import { Text } from 'react-native';

import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';

export const ScoringPenalties = () => {
    const { t } = useLingui();

    return (
        <ScoringSection title={t`Penalties`}>
            <Text style={styles.text}>
                <Trans>Points are deducted for:</Trans>
            </Text>
            <ScoringListItem>
                • <Trans>Time</Trans>: <Text style={styles.value}>{defaultScoringConfig.elapsedCoefficient}</Text> <Trans>per second</Trans>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Mistakes</Trans>: <Text style={styles.value}>{defaultScoringConfig.mistakesCoefficient}</Text>{' '}
                <Trans>per mistake</Trans>
            </ScoringListItem>
            <Text style={styles.text}>
                <Trans>Penalty formula</Trans>:{' '}
                <Text style={styles.value}>
                    <Trans>score × coefficient × count</Trans>
                </Text>
            </Text>
        </ScoringSection>
    );
};
