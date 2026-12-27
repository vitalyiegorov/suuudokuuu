import { useLingui } from '@lingui/react/macro';
import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import { gameStateToString, getDayStreak, isHintFreeRun } from '@suuudokuuu/progress';
import { Redirect } from 'expo-router';

import { isPositiveNumber } from '@rnw-community/shared';

import { CompletedGameResultDetails } from '../../../@generic/components/completed-game-result-details/completed-game-result-details.tsx';
import { GameResultPage } from '../../../@generic/components/game-result-page/game-result-page.tsx';
import { HomeHrefConstant } from '../../../@generic/constants/home-href.constant.ts';
import { useCompletedGameResult } from '../../../@generic/hooks/use-completed-game-result.hook.ts';
import { getLevelRatingText } from '../../../@generic/utils/get-level-rating-text.util.ts';
import { ChallengeRunSummary } from '../../../challenge/components/challenge-run-summary/challenge-run-summary.tsx';
import { getChallengeRecordingSummary } from '../../../challenge/utils/get-challenge-recording-summary.util.ts';
import { isChallengeRecording } from '../../../challenge/utils/is-challenge-recording.util.ts';
import { DailyStreakSummary } from '../../../daily/components/daily-streak-summary/daily-streak-summary.tsx';
import { getTimelineCellSteps } from '../../../game/utils/get-timeline-cell-steps.util.ts';
import { CompletedGameTechniqueSummary } from '../../../history/components/completed-game-technique-summary/completed-game-technique-summary.tsx';
import { usePlayerStats } from '../../../history/query/use-player-stats.query.ts';

import { WinnerCalmResultHero } from './winner-calm-result-hero/winner-calm-result-hero.tsx';
import { WinnerResultHero } from './winner-result-hero/winner-result-hero.tsx';
import { WinnerScreenActions } from './winner-screen-actions/winner-screen-actions.tsx';
import { WinnerScreenSelectors } from './winner-screen.selectors.ts';

export const WinnerScreen = () => {
    const { i18n, t } = useLingui();
    const completedGameResult = useCompletedGameResult();
    const { dailyBestStreak, dailyCompletedDayNumbers } = usePlayerStats();

    if (completedGameResult.kind === 'pending') {
        return null;
    }

    if (completedGameResult.kind === 'redirect') {
        return <Redirect href={HomeHrefConstant} />;
    }

    const { gameState, isCalmMode, retrySetup, timeText } = completedGameResult;
    const { difficulty, hasNewPersonalBestScore, isRatingCeiling, mistakes, rating, score } = gameState;

    const scoreText = new Intl.NumberFormat(i18n.locales).format(score);
    const hintFreeDescriptor = mistakes === 0 ? t`Clean win` : t`Completed`;
    const isHintFree = isHintFreeRun(gameState);
    const winDescriptor = isHintFree ? hintFreeDescriptor : t`Solved with hints`;
    const calmDescriptor = isHintFree ? t`Solved` : t`Solved with hints`;
    const levelText = getLevelRatingText(completedGameResult.difficultyText, rating, isRatingCeiling);
    const scoredDescriptorText = `${winDescriptor} · ${levelText} · ${completedGameResult.mistakesTypeText}`;
    const calmDescriptorText = `${calmDescriptor} · ${levelText}`;
    const moveCount = getTimelineCellSteps(gameState.timelineEvents).length;
    const dailyStreak = isPositiveNumber(gameState.dailyDayNumber) ? getDayStreak(dailyCompletedDayNumbers, gameState.dailyDayNumber) : 0;
    const dailySummary = isPositiveNumber(dailyStreak) ? <DailyStreakSummary bestStreak={dailyBestStreak} streak={dailyStreak} /> : null;
    const footer = <WinnerScreenActions gameState={gameState} retrySetup={retrySetup} />;
    const runSummary = isChallengeRecording(gameState) ? (
        <ChallengeRunSummary
            label={t`Your recording`}
            summary={getChallengeRecordingSummary(gameState.timelineEvents, gameState.elapsedTime)}
            totalTime={gameState.elapsedTime}
        />
    ) : (
        <CompletedGameTechniqueSummary encodedState={gameStateToString(gameState, SharedPayloadKindEnum.Handoff)} />
    );
    const resultHero = isCalmMode ? (
        <WinnerCalmResultHero descriptorText={calmDescriptorText} moveCount={moveCount} />
    ) : (
        <WinnerResultHero
            descriptorText={scoredDescriptorText}
            difficulty={difficulty}
            isPersonalBest={hasNewPersonalBestScore}
            scoreText={scoreText}
        />
    );

    return (
        <GameResultPage footer={footer} testID={WinnerScreenSelectors.Root}>
            {resultHero}

            {dailySummary}

            {runSummary}

            <CompletedGameResultDetails
                resultContext="winner"
                mistakes={mistakes}
                mistakesTestID={WinnerScreenSelectors.MistakesValue}
                timeTestID={WinnerScreenSelectors.TimeValue}
                timeText={timeText}
                ukraineSupportTestID={WinnerScreenSelectors.UkraineSupportCta}
            />
        </GameResultPage>
    );
};
