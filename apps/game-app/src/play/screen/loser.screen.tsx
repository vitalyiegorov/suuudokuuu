import { getSudokuProgress } from "@suuudokuuu/progress";
import { hasLargeText } from "@suuudokuuu/ui";
import { useWindowDimensions } from "react-native";

import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { getMistakesValueText } from "../../@generic/util/get-mistakes-value-text.util.ts";
import { DismissToHome } from "../../chrome/component/dismiss-to-home.component.ts";
import { UkraineSupportCard } from "../../chrome/component/ukraine-support-card.component.tsx";
import { isPuzzleShareable } from "../../game/util/is-puzzle-shareable.util.ts";
import { CompletedGameMetrics } from "../component/completed-game-metrics.component.tsx";
import { GameResultPage } from "../component/game-result-page.component.tsx";
import { LoserScreenActions } from "../component/loser-screen-actions.component.tsx";
import { LoserScreenResultHero } from "../component/loser-screen-result-hero.component.tsx";
import { RetryPuzzleButton } from "../component/retry-puzzle-button.component.tsx";
import { LoserScreenSelectorsEnum } from "../enum/loser-screen-selectors.enum.ts";
import { useCompletedGameResult } from "../hook/use-completed-game-result.hook.ts";

export const LoserScreen = () => {
  const isLargeText = hasLargeText(useWindowDimensions().fontScale);
  const completedGameResult = useCompletedGameResult();

  if (completedGameResult.kind === "pending") {
    return null;
  }

  if (completedGameResult.kind === "redirect") {
    return <DismissToHome />;
  }

  const { gameState, retrySetup, timeText } = completedGameResult;
  const { isRatingCeiling, mistakes, rating } = gameState;

  const progress = getSudokuProgress(gameState);
  const levelText = getLevelRatingText(completedGameResult.difficultyText, rating, isRatingCeiling);
  const detailsText = `${levelText} · ${completedGameResult.mistakesTypeText}`;
  const retryButton = isPuzzleShareable(gameState) ? (
    <RetryPuzzleButton gameState={gameState} testID={LoserScreenSelectorsEnum.RetryButton} />
  ) : null;
  const footer = (
    <LoserScreenActions gameState={gameState} retrySetup={retrySetup}>
      {isLargeText ? null : retryButton}
    </LoserScreenActions>
  );

  return (
    <GameResultPage footer={footer} testID={LoserScreenSelectorsEnum.Root}>
      <LoserScreenResultHero detailsText={detailsText} progressPercent={progress.percent} />

      <CompletedGameMetrics
        mistakesTestID={LoserScreenSelectorsEnum.MistakesValue}
        mistakesText={getMistakesValueText(mistakes, gameState.maxMistakes)}
        timeTestID={LoserScreenSelectorsEnum.TimeValue}
        timeText={timeText}
      />

      {isLargeText ? retryButton : null}

      <UkraineSupportCard testID={LoserScreenSelectorsEnum.UkraineCta} />
    </GameResultPage>
  );
};
