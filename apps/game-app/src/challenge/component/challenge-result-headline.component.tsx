import { useLingui } from "@lingui/react/macro";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { getMistakesTypeText } from "../../@generic/util/get-mistakes-type-text.util.ts";
import { ResultHero } from "../../chrome/component/result-hero.component.tsx";
import { decodeSharedGameState } from "../../game/util/decode-shared-game-state.util.ts";
import { ChallengeLossReasonEnum } from "../enum/challenge-loss-reason.enum.ts";
import { ChallengeResultScreenSelectorsEnum } from "../enum/challenge-result-screen-selectors.enum.ts";
import { ChallengeResultEnum } from "../enum/challenge-result.enum.ts";

import { ChallengeResultMedallion } from "./challenge-result-medallion.component.tsx";

import type { CurrentRunType } from "@suuudokuuu/progress";
import type { ReactNode } from "react";

interface Props extends Pick<CurrentRunType, "challengeState" | "maxMistakes"> {
  readonly result: ChallengeResultEnum;
  readonly lossReason: ChallengeLossReasonEnum;
  readonly children?: ReactNode;
}

export const ChallengeResultHeadline = (props: Props) => {
  const { challengeState, maxMistakes, result, lossReason, children } = props;

  const { t } = useLingui();

  let title = t`Dead even`;
  let flavorText = t`Evenly matched`;
  if (result === ChallengeResultEnum.WON) {
    title = t`Challenge won`;
    flavorText = t`You beat your rival`;
  }
  if (result === ChallengeResultEnum.LOST) {
    title = t`Challenge lost`;
    flavorText =
      lossReason === ChallengeLossReasonEnum.Mistakes
        ? t`Out of mistakes`
        : t`Your rival was faster`;
  }

  const rivalGameState = decodeSharedGameState(challengeState).gameState;
  const difficultyText = t(getDifficultyMessage(rivalGameState.difficulty));
  const levelText = getLevelRatingText(
    difficultyText,
    rivalGameState.rating,
    rivalGameState.isRatingCeiling,
  );
  const mistakesText = t(getMistakesTypeText(maxMistakes));
  const badgeText = `${flavorText} · ${levelText} · ${mistakesText}`;

  return (
    <ResultHero
      descriptorTestID={ChallengeResultScreenSelectorsEnum.OutcomeValue}
      descriptorText={badgeText}
      icon={<ChallengeResultMedallion result={result} />}
      titleText={title}
    >
      {children}
    </ResultHero>
  );
};
