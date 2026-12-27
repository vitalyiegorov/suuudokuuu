import { useLingui } from '@lingui/react/macro';
import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { isNotEmptyString, isPositiveNumber } from '@rnw-community/shared';

import { HomeHrefConstant } from '../../@generic/constant/home-href.constant.ts';
import { TimeConstant } from '../../@generic/constant/time.constant.ts';
import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { ChromeScrollPage } from '../../chrome/component/chrome-scroll-page.component.tsx';
import { ScreenActionBar } from '../../chrome/component/screen-action-bar.component.tsx';
import { UkraineSupportCard } from '../../chrome/component/ukraine-support-card.component.tsx';
import { ChallengeResultHeadline } from '../component/challenge-result-headline.component.tsx';
import { ChallengeResultHomeButton } from '../component/challenge-result-home-button.component.tsx';
import { ChallengeResultMarginCard } from '../component/challenge-result-margin-card.component.tsx';
import { ChallengeResultMedallion } from '../component/challenge-result-medallion.component.tsx';
import { ChallengeResultRivalTimeCard } from '../component/challenge-result-rival-time-card.component.tsx';
import { ChallengeRunSummary } from '../component/challenge-run-summary.component.tsx';
import { ChallengeDurationUnitEnum } from '../enum/challenge-duration-unit.enum.ts';
import { ChallengeLossReasonEnum } from '../enum/challenge-loss-reason.enum.ts';
import { ChallengeResultScreenSelectorsEnum } from '../enum/challenge-result-screen-selectors.enum.ts';
import { ChallengeResultEnum } from '../enum/challenge-result.enum.ts';
import { ChallengeResultScreenStyles as styles } from '../style/challenge-result-screen.style.ts';
import { getChallengeRecordingSummary } from '../util/get-challenge-recording-summary.util.ts';
import { getChallengeRivalRunSummary } from '../util/get-challenge-rival-run-summary.util.ts';

import type { ChallengeDurationPartsInterface } from '../interface/challenge-duration-parts.interface.ts';
import type { CurrentRunType } from '@suuudokuuu/progress';
import type { ReactNode } from 'react';

const getSecondaryPart = (unit: ChallengeDurationUnitEnum, value: number): Pick<ChallengeDurationPartsInterface, 'secondary'> =>
    isPositiveNumber(value) ? { secondary: { unit, value } } : {};

const getChallengeDurationParts = (seconds: number): ChallengeDurationPartsInterface => {
    const normalizedSeconds = Math.max(0, Math.floor(seconds));

    if (normalizedSeconds >= TimeConstant.secondsPerDay) {
        return {
            primary: { unit: ChallengeDurationUnitEnum.DAY, value: Math.floor(normalizedSeconds / TimeConstant.secondsPerDay) },
            ...getSecondaryPart(
                ChallengeDurationUnitEnum.HOUR,
                Math.floor((normalizedSeconds % TimeConstant.secondsPerDay) / TimeConstant.secondsPerHour)
            )
        };
    }

    if (normalizedSeconds >= TimeConstant.secondsPerHour) {
        return {
            primary: { unit: ChallengeDurationUnitEnum.HOUR, value: Math.floor(normalizedSeconds / TimeConstant.secondsPerHour) },
            ...getSecondaryPart(
                ChallengeDurationUnitEnum.MINUTE,
                Math.floor((normalizedSeconds % TimeConstant.secondsPerHour) / TimeConstant.secondsPerMinute)
            )
        };
    }

    if (normalizedSeconds >= TimeConstant.secondsPerMinute) {
        return {
            primary: { unit: ChallengeDurationUnitEnum.MINUTE, value: Math.floor(normalizedSeconds / TimeConstant.secondsPerMinute) },
            ...getSecondaryPart(ChallengeDurationUnitEnum.SECOND, normalizedSeconds % TimeConstant.secondsPerMinute)
        };
    }

    return { primary: { unit: ChallengeDurationUnitEnum.SECOND, value: normalizedSeconds } };
};

interface Props {
    readonly children?: ReactNode;
    readonly gameState: CurrentRunType;
    readonly result: ChallengeResultEnum;
    readonly lossReason?: ChallengeLossReasonEnum;
}

export const ChallengeResultScreen = (props: Props) => {
    const { children, gameState, result, lossReason = ChallengeLossReasonEnum.Time } = props;
    const { elapsedTime, challengeTime, sudokuString, challengeState, mistakes, maxMistakes, timelineEvents } = gameState;

    const { t } = useLingui();
    const elapsedTimeText = useTimerText(elapsedTime);
    const challengeTimeText = useTimerText(challengeTime);

    if (!isNotEmptyString(sudokuString) && elapsedTime === 0) {
        return <Redirect href={HomeHrefConstant} />;
    }

    const marginSeconds = Math.abs(challengeTime - elapsedTime);
    const durationParts = getChallengeDurationParts(marginSeconds);
    const playerSummary = getChallengeRecordingSummary(timelineEvents, elapsedTime);
    const rivalSummary = getChallengeRivalRunSummary(challengeState, challengeTime);
    const lostByMistakes = result === ChallengeResultEnum.LOST && lossReason === ChallengeLossReasonEnum.Mistakes;
    const lostByTime = result === ChallengeResultEnum.LOST && lossReason === ChallengeLossReasonEnum.Time;

    const ukraineSupportContext = result === ChallengeResultEnum.LOST ? 'loser' : 'winner';

    return (
        <ChromeScrollPage
            footer={<ScreenActionBar right={<ChallengeResultHomeButton />}>{children}</ScreenActionBar>}
            testID={ChallengeResultScreenSelectorsEnum.Root}
        >
            <View style={styles.content}>
                <ChallengeResultMedallion result={result} />

                <ChallengeResultHeadline
                    challengeState={challengeState}
                    lossReason={lossReason}
                    maxMistakes={maxMistakes}
                    result={result}
                />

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
                    testID={ChallengeResultScreenSelectorsEnum.PlayerRun}
                    totalTime={elapsedTime}
                />

                <ChallengeRunSummary
                    label={t`Rival's run`}
                    summary={rivalSummary}
                    testID={ChallengeResultScreenSelectorsEnum.RivalRun}
                    totalTime={challengeTime}
                />

                <UkraineSupportCard context={ukraineSupportContext} testID={ChallengeResultScreenSelectorsEnum.UkraineSupportCta} />
            </View>
        </ChromeScrollPage>
    );
};
