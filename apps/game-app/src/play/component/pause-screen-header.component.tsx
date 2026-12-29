import { useLingui } from "@lingui/react/macro";
import LucidePause from "lucide-react-native/icons/pause";
import { use } from "react";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameResultHeroIconSize } from "../constant/game-result-hero-icon-size.constant.ts";

import { GameResultHero } from "./game-result-hero.component.tsx";

interface Props {
  readonly detailsText: string;
  readonly testID: string;
}

export const PauseScreenHeader = ({ detailsText, testID }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  return (
    <GameResultHero
      descriptorTestID={testID}
      descriptorText={detailsText}
      icon={
        <LucidePause
          color={theme.colors.text.primary}
          size={GameResultHeroIconSize}
          strokeWidth={2.2}
        />
      }
      titleText={t`Paused`}
    />
  );
};
