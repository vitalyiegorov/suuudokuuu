import { Trans, useLingui } from '@lingui/react/macro';
import { defaultScoringConfig } from '@suuudokuuu/progress';
import { View } from 'react-native';

import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { ScoringAssists } from '../component/scoring-assists.component.tsx';
import { ScoringBaseScore } from '../component/scoring-base-score.component.tsx';
import { ScoringCompletionBonuses } from '../component/scoring-completion-bonuses.component.tsx';
import { ScoringMistakesBonus } from '../component/scoring-mistakes-bonus.component.tsx';
import { ScoringPenalties } from '../component/scoring-penalties.component.tsx';
import { ScoringSection } from '../component/scoring-section.component.tsx';
import { ScoringText } from '../component/scoring-text.component.tsx';
import { ScoringTips } from '../component/scoring-tips.component.tsx';
import { ScoringValue } from '../component/scoring-value.component.tsx';
import { ScoringScreenSelectorsEnum } from '../enum/scoring-screen-selectors.enum.ts';
import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

export const ScoringScreen = () => {
    const { t } = useLingui();

    return (
        <CollapsibleChromePage
            contentContainerStyle={styles.scrollViewContent}
            testID={ScoringScreenSelectorsEnum.Root}
            title={t`How scoring works`}
        >
            <View style={styles.section}>
                <ScoringText>
                    <Trans>Score is calculated for each correct cell placement based on difficulty, bonuses, and penalties.</Trans>
                </ScoringText>
            </View>
            <ScoringBaseScore />
            <ScoringMistakesBonus />
            <ScoringCompletionBonuses />
            <ScoringPenalties />
            <ScoringAssists />
            <ScoringSection title={t`Minimum score`}>
                <ScoringText>
                    <Trans>No matter how many penalties, you always earn at least</Trans>{' '}
                    <ScoringValue>{defaultScoringConfig.correctMinValue}</ScoringValue> <Trans>points per correct placement.</Trans>
                </ScoringText>
            </ScoringSection>
            <ScoringTips />
        </CollapsibleChromePage>
    );
};
