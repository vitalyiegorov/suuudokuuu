import { useLingui } from "@lingui/react/macro";
import { Redirect, useRouter } from "expo-router";

import { isNotEmptyString } from "@rnw-community/shared";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { getMistakesTypeText } from "../../@generic/util/get-mistakes-type-text.util.ts";
import { getMistakesValueText } from "../../@generic/util/get-mistakes-value-text.util.ts";
import { UkraineSupportCard } from "../../chrome/component/ukraine-support-card.component.tsx";
import { useHardwareBack } from "../../chrome/hook/use-hardware-back.hook.ts";
import { useCurrentRun } from "../../game/hook/use-current-run.hook.ts";
import { useResumeGame } from "../../game/hook/use-resume-game.hook.ts";
import { useShareGame } from "../../game/hook/use-share-game.hook.ts";
import { GameResultPage } from "../component/game-result-page.component.tsx";
import { PauseScreenActions } from "../component/pause-screen-actions.component.tsx";
import { PauseScreenHeader } from "../component/pause-screen-header.component.tsx";
import { PauseScreenProgressCard } from "../component/pause-screen-progress-card.component.tsx";
import { PauseScreenStats } from "../component/pause-screen-stats.component.tsx";
import { PauseScreenSelectorsEnum } from "../enum/pause-screen-selectors.enum.ts";

export const PauseScreen = () => {
  const { i18n, t } = useLingui();
  const router = useRouter();
  const {
    challengeState,
    difficulty,
    elapsedTime,
    isRatingCeiling,
    maxMistakes,
    mistakes,
    rating,
    score,
  } = useCurrentRun();

  const handleResume = useResumeGame();
  const handleShare = useShareGame();
  const handleHome = () => router.dismissTo(HomeHrefConstant);
  useHardwareBack(handleHome);

  const difficultyText = t(getDifficultyMessage(difficulty));
  const levelRatingText = getLevelRatingText(difficultyText, rating, isRatingCeiling);
  const mistakesTypeText = t(getMistakesTypeText(maxMistakes));

  const detailsText = `${levelRatingText} · ${mistakesTypeText}`;
  const timeText = useTimerText(elapsedTime);
  const scoreText = new Intl.NumberFormat(i18n.locales).format(score);
  const mistakesText = getMistakesValueText(mistakes, maxMistakes);

  if (isNotEmptyString(challengeState)) {
    return <Redirect href="/game" />;
  }
  const footer = (
    <PauseScreenActions onHome={handleHome} onResume={handleResume} onShare={handleShare} />
  );

  return (
    <GameResultPage footer={footer} testID={PauseScreenSelectorsEnum.Root}>
      <PauseScreenHeader detailsText={detailsText} testID={PauseScreenSelectorsEnum.DetailsValue} />
      <PauseScreenProgressCard />
      <PauseScreenStats mistakesText={mistakesText} scoreText={scoreText} timeText={timeText} />
      <UkraineSupportCard testID={PauseScreenSelectorsEnum.UkraineCta} />
    </GameResultPage>
  );
};
