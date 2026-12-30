import { useLingui } from "@lingui/react/macro";
import LucideX from "lucide-react-native/icons/x";
import { use } from "react";

import { isPositiveNumber } from "@rnw-community/shared";

import { ResultHeroValue } from "../../chrome/component/result-hero-value.component.tsx";
import { ResultHero } from "../../chrome/component/result-hero.component.tsx";
import { ResultHeroIconSize } from "../../chrome/constant/result-hero-icon-size.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { LoserScreenSelectorsEnum } from "../enum/loser-screen-selectors.enum.ts";

interface Props {
  readonly detailsText: string;
  readonly progressPercent: number;
}

export const LoserScreenResultHero = ({ detailsText, progressPercent }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  return (
    <ResultHero
      descriptorText={detailsText}
      icon={<LucideX color={theme.colors.danger} size={ResultHeroIconSize} strokeWidth={2.2} />}
      titleText={t`Out of mistakes`}
    >
      {isPositiveNumber(progressPercent) ? (
        <ResultHeroValue
          eyebrowText={t`You got to`}
          testID={LoserScreenSelectorsEnum.ProgressValue}
          valueText={`${progressPercent}%`}
        />
      ) : null}
    </ResultHero>
  );
};
