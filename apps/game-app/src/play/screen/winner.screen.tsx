import { useLingui } from "@lingui/react/macro";
import { SharedPayloadKindEnum, TimelineEventKindEnum } from "@suuudokuuu/encoder";
import { gameStateToString, getDayStreak, isHintFreeRun } from "@suuudokuuu/progress";
import { AppCard } from "@suuudokuuu/ui";

import { isPositiveNumber } from "@rnw-community/shared";

import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { getMistakesValueText } from "../../@generic/util/get-mistakes-value-text.util.ts";
import { DismissToHome } from "../../chrome/component/dismiss-to-home.component.ts";
import { UkraineSupportCard } from "../../chrome/component/ukraine-support-card.component.tsx";
import { WinConfetti } from "../../chrome/component/win-confetti.component.tsx";
import { ChallengeRunSummary } from "../../challenge/component/challenge-run-summary.component.tsx";
import { getChallengeRecordingSummary } from "../../challenge/util/get-challenge-recording-summary.util.ts";
import { isChallengeRecording } from "../../challenge/util/is-challenge-recording.util.ts";
import { DailyStreakSummary } from "../../daily/component/daily-streak-summary.component.tsx";
import { getTimelineCellSteps } from "../../game/util/get-timeline-cell-steps.util.ts";
import { CompletedGameTechniqueSummary } from "../../history/component/completed-game-technique-summary.component.tsx";
import { usePlayerStats } from "../../history/hook/use-player-stats.hook.ts";
import { CompletedGameMetrics } from "../component/completed-game-metrics.component.tsx";
import { GameResultPage } from "../component/game-result-page.component.tsx";
import { WinnerCalmResultHero } from "../component/winner-calm-result-hero.component.tsx";
import { WinnerResultHero } from "../component/winner-result-hero.component.tsx";
import { WinnerScreenActions } from "../component/winner-screen-actions.component.tsx";
import { WinnerScreenSelectorsEnum } from "../enum/winner-screen-selectors.enum.ts";
import { useCompletedGameResult } from "../hook/use-completed-game-result.hook.ts";

export const WinnerScreen = () => {
  const { i18n, t } = useLingui();
  const completedGameResult = useCompletedGameResult();
  const { dailyBestStreak, dailyCompletedDayNumbers } = usePlayerStats();

  if (completedGameResult.kind === "pending") {
    return null;
  }

  if (completedGameResult.kind === "redirect") {
    return <DismissToHome />;
  }

  const { gameState, isCalmMode, retrySetup, timeText } = completedGameResult;
  const { difficulty, hasNewPersonalBestScore, isRatingCeiling, mistakes, rating, score } =
    gameState;

  const scoreText = new Intl.NumberFormat(i18n.locales).format(score);
  const isHintFree = isHintFreeRun(gameState);
  const winDescriptor = isHintFree && mistakes === 0 ? t`Clean win` : t`Completed`;
  const calmDescriptor = isHintFree ? t`Solved` : t`Solved with hints`;
  const levelText = getLevelRatingText(completedGameResult.difficultyText, rating, isRatingCeiling);
  const scoredDescriptorText = `${winDescriptor} · ${levelText} · ${completedGameResult.mistakesTypeText}`;
  const calmDescriptorText = `${calmDescriptor} · ${levelText}`;
  const moveCount = getTimelineCellSteps(gameState.timelineEvents).length;
  const hintCount = gameState.timelineEvents.filter(
    ({ kind }) => kind === TimelineEventKindEnum.Hint,
  ).length;
  const dailyStreak = isPositiveNumber(gameState.dailyDayNumber)
    ? getDayStreak(dailyCompletedDayNumbers, gameState.dailyDayNumber)
    : 0;
  const dailySummary = isPositiveNumber(dailyStreak) ? (
    <DailyStreakSummary bestStreak={dailyBestStreak} streak={dailyStreak} />
  ) : null;
  const footer = <WinnerScreenActions gameState={gameState} retrySetup={retrySetup} />;
  const runSummary = isChallengeRecording(gameState) ? (
    <AppCard>
      <ChallengeRunSummary
        label={t`Your recording`}
        summary={getChallengeRecordingSummary(gameState.timelineEvents, gameState.elapsedTime)}
        totalTime={gameState.elapsedTime}
      />
    </AppCard>
  ) : (
    <CompletedGameTechniqueSummary
      variant="result"
      encodedState={gameStateToString(gameState, SharedPayloadKindEnum.Handoff)}
    />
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
    <GameResultPage
      backdrop={<WinConfetti />}
      footer={footer}
      testID={WinnerScreenSelectorsEnum.Root}
    >
      {resultHero}

      <CompletedGameMetrics
        mistakesTestID={WinnerScreenSelectorsEnum.MistakesValue}
        mistakesText={getMistakesValueText(mistakes, gameState.maxMistakes)}
        timeTestID={WinnerScreenSelectorsEnum.TimeValue}
        timeText={timeText}
        {...(isPositiveNumber(hintCount) && {
          hintsTestID: WinnerScreenSelectorsEnum.HintsValue,
          hintsText: String(hintCount),
        })}
      />

      {dailySummary}

      {runSummary}

      <UkraineSupportCard testID={WinnerScreenSelectorsEnum.UkraineSupportCta} />
    </GameResultPage>
  );
};
