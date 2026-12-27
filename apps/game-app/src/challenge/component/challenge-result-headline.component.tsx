import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { use } from 'react';
import { Text, View } from 'react-native';

import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';
import { getLevelRatingText } from '../../@generic/util/get-level-rating-text.util.ts';
import { getMistakesTypeText } from '../../@generic/util/get-mistakes-type-text.util.ts';
import { Header } from '../../chrome/component/header.component.tsx';
import { decodeSharedGameState } from '../../game/util/decode-shared-game-state.util.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ChallengeLossReasonEnum } from '../enum/challenge-loss-reason.enum.ts';
import { ChallengeResultScreenSelectorsEnum } from '../enum/challenge-result-screen-selectors.enum.ts';
import { ChallengeResultEnum } from '../enum/challenge-result.enum.ts';
import { ChallengeResultHeadlineStyles as styles } from '../style/challenge-result-headline.style.ts';

import type { CurrentRunType } from '@suuudokuuu/progress';

interface Props extends Pick<CurrentRunType, 'challengeState' | 'maxMistakes'> {
    readonly result: ChallengeResultEnum;
    readonly lossReason: ChallengeLossReasonEnum;
}

export const ChallengeResultHeadline = (props: Props) => {
    const { challengeState, maxMistakes, result, lossReason } = props;

    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    let title = t`Dead even`;
    let flavorText = t`Evenly matched`;
    if (result === ChallengeResultEnum.WON) {
        title = t`Challenge won`;
        flavorText = t`You beat your rival`;
    }
    if (result === ChallengeResultEnum.LOST) {
        title = t`Challenge lost`;
        flavorText = lossReason === ChallengeLossReasonEnum.Mistakes ? t`Out of mistakes` : t`Your rival was faster`;
    }

    const rivalGameState = decodeSharedGameState(challengeState).gameState;
    const difficultyText = t(getDifficultyMessage(rivalGameState.difficulty));
    const levelText = getLevelRatingText(difficultyText, rivalGameState.rating, rivalGameState.isRatingCeiling);
    const mistakesText = t(getMistakesTypeText(maxMistakes));
    const badgeText = `${flavorText} · ${levelText} · ${mistakesText}`;

    const pillStyle = [styles.pill, { backgroundColor: theme.colors.ink }];
    const pillTextStyle = [styles.pillText, { color: theme.colors.inkText }];

    return (
        <>
            <Header maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={styles.title} text={title} />

            <View style={pillStyle}>
                <Text
                    maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                    style={pillTextStyle}
                    testID={ChallengeResultScreenSelectorsEnum.OutcomeValue}
                >
                    {badgeText}
                </Text>
            </View>
        </>
    );
};
