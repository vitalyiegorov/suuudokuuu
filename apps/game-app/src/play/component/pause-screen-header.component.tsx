import { useLingui } from "@lingui/react/macro";
import LucidePause from "lucide-react-native/icons/pause";
import { use } from "react";

import { ResultHero } from "../../chrome/component/result-hero.component.tsx";
import { ResultHeroIconSize } from "../../chrome/constant/result-hero-icon-size.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";

interface Props {
  readonly detailsText: string;
  readonly testID: string;
}

export const PauseScreenHeader = ({ detailsText, testID }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  return (
    <ResultHero
      descriptorTestID={testID}
      descriptorText={detailsText}
      icon={
        <LucidePause
          color={theme.colors.text.primary}
          size={ResultHeroIconSize}
          strokeWidth={2.2}
        />
      }
      titleText={t`Paused`}
    />
  );
};
