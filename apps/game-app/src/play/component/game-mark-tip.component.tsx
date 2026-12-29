import { Trans } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { FitText } from "@suuudokuuu/ui";
import { use } from "react";

import { ChallengeRaceBadgeFrame } from "../../challenge/component/challenge-race-badge-frame.component.tsx";
import { ChallengeRaceBadgeStyles } from "../../challenge/style/challenge-race-badge.style.ts";
import { CellMarkShape } from "../../game/component/cell-mark-shape.component.tsx";
import { useGameSnapshot } from "../../game/hook/use-game-snapshot.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameMarkPadSelectorsEnum } from "../../game/enum/game-mark-pad-selectors.enum.ts";
import { GameTechniqueBadgeStyles as styles } from "../style/game-technique-badge.style.ts";

const shapeSize = 15;

export const GameMarkTip = () => {
  const { theme } = use(ThemeContext);
  const { activeMark } = useGameSnapshot();

  const labelStyle = [
    ChallengeRaceBadgeStyles.label,
    styles.tipLabel,
    { color: theme.colors.text.primary },
  ];

  return (
    <ChallengeRaceBadgeFrame testID={GameMarkPadSelectorsEnum.Tip}>
      <CellMarkShape mark={activeMark} outlineColor={theme.colors.text.primary} size={shapeSize} />
      <FitText
        adjustsFontSizeToFit
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        numberOfLines={1}
        style={labelStyle}
      >
        <Trans>Tap cells to mark them</Trans>
      </FitText>
    </ChallengeRaceBadgeFrame>
  );
};
