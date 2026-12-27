import { Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';
import { Text } from 'react-native';

import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';

export const ScoringAssists = () => {
    const { t } = useLingui();
    const minimumHintPenalty = defaultScoringConfig.correctMinValue;

    return (
        <ScoringSection title={t`Assists`}>
            <Text style={styles.text}>
                <Trans>An assist is charged once, as a fraction of one plain placement at your difficulty and mistake limit:</Trans>
            </Text>
            <ScoringListItem>
                • <Trans>Each hint level you reveal</Trans>: <Text style={styles.value}>×{defaultScoringConfig.hintCoefficient}</Text>{' '}
                <Trans>of one placement</Trans> (<Trans>minimum {minimumHintPenalty} points</Trans>)
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Undoing a placement</Trans>: <Text style={styles.value}>×{defaultScoringConfig.undoCoefficient}</Text>{' '}
                <Trans>of one placement</Trans>
            </ScoringListItem>
            <Text style={styles.text}>
                <Trans>
                    Undo also returns the points that the undone placement earned, so replaying the same cell can never earn them twice. A
                    hint has up to four levels: the technique and region, the pattern cells, the full walkthrough, and placing the digit.
                    Each level is charged when you reveal it, so dismissing a hint keeps only the levels you already saw. Undoing a pencil
                    mark is always free.
                </Trans>
            </Text>
            <Text style={styles.text}>
                <Trans>A direct Reveal costs one level only when you apply it.</Trans>
            </Text>
        </ScoringSection>
    );
};
