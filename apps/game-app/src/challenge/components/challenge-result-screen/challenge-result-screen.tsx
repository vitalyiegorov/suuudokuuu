import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { Redirect } from 'expo-router';
import { use } from 'react';
import { Text, View } from 'react-native';

import { isNotEmptyString } from '@rnw-community/shared';

import { ChromeScrollPage } from '../../../@generic/components/chrome-scroll-page/chrome-scroll-page.tsx';
import { Header } from '../../../@generic/components/header/header.tsx';
import { ScreenActionBar } from '../../../@generic/components/screen-action-bar/screen-action-bar.tsx';
import { UkraineSupportCard } from '../../../@generic/components/ukraine-support-card/ukraine-support-card.tsx';
import { HomeHrefConstant } from '../../../@generic/constants/home-href.constant.ts';
import { useTimerText } from '../../../@generic/hooks/use-timer-text.hook.ts';
import { getDifficultyMessage } from '../../../@generic/utils/get-difficulty-message.util.ts';
import { getLevelRatingText } from '../../../@generic/utils/get-level-rating-text.util.ts';
import { getMistakesTypeText } from '../../../@generic/utils/get-mistakes-type-text.util.ts';
import { decodeSharedGameState } from '../../../game/utils/decode-shared-game-state.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { ChallengeLossReason } from '../../enums/challenge-loss-reason.enum.ts';
import { ChallengeResultEnum } from '../../enums/challenge-result.enum.ts';
import { getChallengeDurationParts } from '../../utils/get-challenge-duration-parts.util.ts';
import { getChallengeRecordingSummary } from '../../utils/get-challenge-recording-summary.util.ts';
import { getChallengeRivalRunSummary } from '../../utils/get-challenge-rival-run-summary.util.ts';
import { ChallengeResultHomeButton } from '../challenge-result-home-button/challenge-result-home-button.tsx';
import { ChallengeResultMarginCard } from '../challenge-result-margin-card/challenge-result-margin-card.tsx';
import { ChallengeResultMedallion } from '../challenge-result-medallion/challenge-result-medallion.tsx';
import { ChallengeResultRivalTimeCard } from '../challenge-result-rival-time-card/challenge-result-rival-time-card.tsx';
import { ChallengeRunSummary } from '../challenge-run-summary/challenge-run-summary.tsx';

import { ChallengeResultScreenSelectors } from './challenge-result-screen.selectors.ts';
import { ChallengeResultScreenStyles as styles } from './challenge-result-screen.styles.ts';

import type { CurrentRunType } from '@suuudokuuu/progress';
import type { ReactNode } from 'react';

interface Props {
    readonly children?: ReactNode;
    readonly gameState: CurrentRunType;
    readonly result: ChallengeResultEnum;
    readonly lossReason?: ChallengeLossReason;
}

export const ChallengeResultScreen = (props: Props) => {
    const { children, gameState, result, lossReason = ChallengeLossReason.Time } = props;
    const { elapsedTime, challengeTime, sudokuString, challengeState, mistakes, maxMistakes, timelineEvents } = gameState;

    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const elapsedTimeText = useTimerText(elapsedTime);
    const challengeTimeText = useTimerText(challengeTime);

    if (!isNotEmptyString(sudokuString) && elapsedTime === 0) {
        return <Redirect href={HomeHrefConstant} />;
    }

    const marginSeconds = Math.abs(challengeTime - elapsedTime);
    const durationParts = getChallengeDurationParts(marginSeconds);
    const playerSummary = getChallengeRecordingSummary(timelineEvents, elapsedTime);
    const rivalSummary = getChallengeRivalRunSummary(challengeState, challengeTime);
    const rivalGameState = decodeSharedGameState(challengeState).gameState;
    const lostByMistakes = result === ChallengeResultEnum.LOST && lossReason === ChallengeLossReason.Mistakes;
    const lostByTime = result === ChallengeResultEnum.LOST && lossReason === ChallengeLossReason.Time;

    let title = t`Dead even`;
    let flavorText = t`Evenly matched`;
    if (result === ChallengeResultEnum.WON) {
        title = t`Challenge won`;
        flavorText = t`You beat your rival`;
    }
    if (result === ChallengeResultEnum.LOST) {
        title = t`Challenge lost`;
        flavorText = lostByMistakes ? t`Out of mistakes` : t`Your rival was faster`;
    }

    const difficultyText = t(getDifficultyMessage(rivalGameState.difficulty));
    const levelText = getLevelRatingText(difficultyText, rivalGameState.rating, rivalGameState.isRatingCeiling);
    const mistakesText = t(getMistakesTypeText(maxMistakes));
    const badgeText = `${flavorText} · ${levelText} · ${mistakesText}`;

    const ukraineSupportContext = result === ChallengeResultEnum.LOST ? 'loser' : 'winner';
    const pillStyle = [styles.pill, { backgroundColor: theme.colors.ink }];
    const pillTextStyle = [styles.pillText, { color: theme.colors.inkText }];

    return (
        <ChromeScrollPage
            footer={<ScreenActionBar right={<ChallengeResultHomeButton />}>{children}</ScreenActionBar>}
            testID={ChallengeResultScreenSelectors.Root}
        >
            <View style={styles.content}>
                <ChallengeResultMedallion result={result} />

                <Header maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={styles.title} text={title} />

                <View style={pillStyle}>
                    <Text
                        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                        style={pillTextStyle}
                        testID={ChallengeResultScreenSelectors.OutcomeValue}
                    >
                        {badgeText}
                    </Text>
                </View>

                {lostByTime ? (
                    <ChallengeResultRivalTimeCard rivalTimeText={challengeTimeText} />
                ) : (
                    <ChallengeResultMarginCard
                        durationParts={durationParts}
                        lostByMistakes={lostByMistakes}
                        mistakes={mistakes}
                        opponentTimeText={challengeTimeText}
                        playerTimeText={elapsedTimeText}
                        result={result}
                    />
                )}

                <ChallengeRunSummary
                    label={t`Your run`}
                    summary={playerSummary}
                    testID={ChallengeResultScreenSelectors.PlayerRun}
                    totalTime={elapsedTime}
                />

                <ChallengeRunSummary
                    label={t`Rival's run`}
                    summary={rivalSummary}
                    testID={ChallengeResultScreenSelectors.RivalRun}
                    totalTime={challengeTime}
                />

                <UkraineSupportCard context={ukraineSupportContext} testID={ChallengeResultScreenSelectors.UkraineSupportCta} />
            </View>
        </ChromeScrollPage>
    );
};
