import { Trans, useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import LucideSparkles from "lucide-react-native/icons/sparkles";
import LucideTrophy from "lucide-react-native/icons/trophy";
import { use } from "react";

import { CelebrationPulse } from "../../chrome/component/celebration-pulse.component.tsx";
import { ResultHeroValue } from "../../chrome/component/result-hero-value.component.tsx";
import { ResultHero } from "../../chrome/component/result-hero.component.tsx";
import { ResultHeroIconSize } from "../../chrome/constant/result-hero-icon-size.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";

import { GameResultNote } from "./game-result-note.component.tsx";

import type { CelebrationPulseVariantType } from "../../chrome/type/celebration-pulse-variant.type.ts";

const HeroPulseSize = 72;

const winnerResultHeroGetCelebrationVariant = (
  difficulty: DifficultyEnum,
): CelebrationPulseVariantType => {
  if (difficulty === DifficultyEnum.Infinity) {
    return "infinity";
  }

  if (difficulty === DifficultyEnum.Hell) {
    return "hell";
  }

  return "default";
};

interface Props {
  readonly descriptorText: string;
  readonly difficulty: DifficultyEnum;
  readonly isPersonalBest: boolean;
  readonly scoreText: string;
}

export const WinnerResultHero = ({
  descriptorText,
  difficulty,
  isPersonalBest,
  scoreText,
}: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const celebrationVariant = winnerResultHeroGetCelebrationVariant(difficulty);

  return (
    <ResultHero
      descriptorText={descriptorText}
      icon={
        <CelebrationPulse
          color={theme.colors.text.primary}
          size={HeroPulseSize}
          variant={celebrationVariant}
        >
          <LucideTrophy
            color={theme.colors.text.primary}
            size={ResultHeroIconSize}
            strokeWidth={2.2}
          />
        </CelebrationPulse>
      }
      titleText={t`Winner, winner!`}
    >
      <ResultHeroValue eyebrowText={t`Final score`} valueText={scoreText} />

      {isPersonalBest ? (
        <GameResultNote icon={LucideSparkles}>
          <Trans>New personal best</Trans>
        </GameResultNote>
      ) : null}
    </ResultHero>
  );
};
