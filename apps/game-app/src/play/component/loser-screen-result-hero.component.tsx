import { useLingui } from "@lingui/react/macro";
import LucideX from "lucide-react-native/icons/x";
import { use } from "react";

import { isPositiveNumber } from "@rnw-community/shared";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameResultHeroIconSize } from "../constant/game-result-hero-icon-size.constant.ts";
import { LoserScreenSelectorsEnum } from "../enum/loser-screen-selectors.enum.ts";

import { GameResultHeroValue } from "./game-result-hero-value.component.tsx";
import { GameResultHero } from "./game-result-hero.component.tsx";

interface Props {
  readonly detailsText: string;
  readonly progressPercent: number;
}

export const LoserScreenResultHero = ({ detailsText, progressPercent }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  return (
    <GameResultHero
      descriptorText={detailsText}
      icon={<LucideX color={theme.colors.danger} size={GameResultHeroIconSize} strokeWidth={2.2} />}
      titleText={t`Out of mistakes`}
    >
      {isPositiveNumber(progressPercent) ? (
        <GameResultHeroValue
          eyebrowText={t`You got to`}
          testID={LoserScreenSelectorsEnum.ProgressValue}
          valueText={`${progressPercent}%`}
        />
      ) : null}
    </GameResultHero>
  );
};
