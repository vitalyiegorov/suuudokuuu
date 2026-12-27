import { Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';
import { Text } from 'react-native';

import { Difficulties } from '../../@generic/constant/difficulties.constant.ts';
import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import { ScoringDifficultyItem } from './scoring-difficulty-item.component.tsx';
import { ScoringSection } from './scoring-section.component.tsx';

export const ScoringBaseScore = () => {
    const { t } = useLingui();

    return (
        <ScoringSection title={t`Base score`}>
            <Text style={styles.text}>
                <Trans>Each correct placement starts with a base value:</Trans>{' '}
                <Text style={styles.value}>{defaultScoringConfig.correctValue}</Text>
            </Text>
            <Text style={styles.text}>
                <Trans>This value is multiplied by the difficulty coefficient:</Trans>
            </Text>
            {Difficulties.map(difficulty => (
                <ScoringDifficultyItem difficulty={difficulty} key={difficulty} />
            ))}
        </ScoringSection>
    );
};
