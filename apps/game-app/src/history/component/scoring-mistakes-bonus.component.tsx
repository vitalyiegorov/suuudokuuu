import { Plural, Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';
import { Text } from 'react-native';

import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import { ScoringListItem } from './scoring-list-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';

export const ScoringMistakesBonus = () => {
    const { t } = useLingui();

    return (
        <ScoringSection title={t`Max mistakes bonus`}>
            <Text style={styles.text}>
                <Trans>Playing with fewer mistakes allowed gives you a score multiplier:</Trans>
            </Text>
            <ScoringListItem>
                • <Trans>Relaxed</Trans> (<Trans>No limit</Trans>):{' '}
                <Text style={styles.value}>×{defaultScoringConfig.maxMistakesCoefficients[99]}</Text>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Standard</Trans> (<Plural value={3} one="# mistake" other="# mistakes" />
                ): <Text style={styles.value}>×{defaultScoringConfig.maxMistakesCoefficients[3]}</Text>
            </ScoringListItem>
            <ScoringListItem>
                • <Trans>Hardcore</Trans> (<Plural value={0} one="# mistake" other="# mistakes" />
                ): <Text style={styles.value}>×{defaultScoringConfig.maxMistakesCoefficients[0]}</Text>
            </ScoringListItem>
        </ScoringSection>
    );
};
