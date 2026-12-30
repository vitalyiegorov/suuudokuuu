import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import LucideCheck from "lucide-react-native/icons/check";
import { use } from "react";

import { CelebrationPulse } from "../../chrome/component/celebration-pulse.component.tsx";
import { ResultHeroValue } from "../../chrome/component/result-hero-value.component.tsx";
import { ResultHero } from "../../chrome/component/result-hero.component.tsx";
import { ResultHeroIconSize } from "../../chrome/constant/result-hero-icon-size.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";

const HeroPulseSize = 72;

interface Props {
  readonly descriptorText: string;
  readonly moveCount: number;
}

export const WinnerCalmResultHero = ({ descriptorText, moveCount }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const moveCountText = t({ message: plural(moveCount, { one: "# move", other: "# moves" }) });

  return (
    <ResultHero
      descriptorText={descriptorText}
      icon={
        <CelebrationPulse color={theme.colors.text.primary} size={HeroPulseSize}>
          <LucideCheck
            color={theme.colors.text.primary}
            size={ResultHeroIconSize}
            strokeWidth={2.2}
          />
        </CelebrationPulse>
      }
      titleText={t`Puzzle complete`}
    >
      <ResultHeroValue eyebrowText={t`Solved in`} valueText={moveCountText} />
    </ResultHero>
  );
};
