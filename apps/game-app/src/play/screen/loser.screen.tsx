import { getSudokuProgress } from "@suuudokuuu/progress";
import { Redirect } from "expo-router";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { getMistakesValueText } from "../../@generic/util/get-mistakes-value-text.util.ts";
import { UkraineSupportCard } from "../../chrome/component/ukraine-support-card.component.tsx";
import { CompletedGameMetrics } from "../component/completed-game-metrics.component.tsx";
import { GameResultPage } from "../component/game-result-page.component.tsx";
import { LoserScreenActions } from "../component/loser-screen-actions.component.tsx";
import { LoserScreenResultHero } from "../component/loser-screen-result-hero.component.tsx";
import { LoserScreenSelectorsEnum } from "../enum/loser-screen-selectors.enum.ts";
import { useCompletedGameResult } from "../hook/use-completed-game-result.hook.ts";

export const LoserScreen = () => {
  const completedGameResult = useCompletedGameResult();

  if (completedGameResult.kind === "pending") {
    return null;
  }

  if (completedGameResult.kind === "redirect") {
    return <Redirect href={HomeHrefConstant} />;
  }

  const { gameState, retrySetup, timeText } = completedGameResult;
  const { isRatingCeiling, mistakes, rating } = gameState;

  const progress = getSudokuProgress(gameState);
  const levelText = getLevelRatingText(completedGameResult.difficultyText, rating, isRatingCeiling);
  const detailsText = `${levelText} · ${completedGameResult.mistakesTypeText}`;
  const footer = <LoserScreenActions gameState={gameState} retrySetup={retrySetup} />;

  return (
    <GameResultPage footer={footer} testID={LoserScreenSelectorsEnum.Root}>
      <LoserScreenResultHero detailsText={detailsText} progressPercent={progress.percent} />

      <CompletedGameMetrics
        mistakesTestID={LoserScreenSelectorsEnum.MistakesValue}
        mistakesText={getMistakesValueText(mistakes, gameState.maxMistakes)}
        timeTestID={LoserScreenSelectorsEnum.TimeValue}
        timeText={timeText}
      />

      <UkraineSupportCard testID={LoserScreenSelectorsEnum.UkraineCta} />
    </GameResultPage>
  );
};
