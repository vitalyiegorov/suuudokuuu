import { Trans } from "@lingui/react/macro";
import { use } from "react";

import { ChallengeRaceBadgeFrame } from "../../challenge/component/challenge-race-badge-frame.component.tsx";
import { ChallengeRaceBadgeLabel } from "../../challenge/component/challenge-race-badge-label.component.tsx";
import { CellMarkShape } from "../../game/component/cell-mark-shape.component.tsx";
import { useGameSnapshot } from "../../game/hook/use-game-snapshot.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameMarkPadSelectorsEnum } from "../../game/enum/game-mark-pad-selectors.enum.ts";

const shapeSize = 15;

export const GameMarkTip = () => {
  const { theme } = use(ThemeContext);
  const { activeMark } = useGameSnapshot();

  return (
    <ChallengeRaceBadgeFrame testID={GameMarkPadSelectorsEnum.Tip}>
      <CellMarkShape mark={activeMark} outlineColor={theme.colors.text.primary} size={shapeSize} />
      <ChallengeRaceBadgeLabel>
        <Trans>Tap cells to mark them</Trans>
      </ChallengeRaceBadgeLabel>
    </ChallengeRaceBadgeFrame>
  );
};
