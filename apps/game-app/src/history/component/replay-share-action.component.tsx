import { useLingui } from "@lingui/react/macro";
import { SharedPayloadKindEnum } from "@suuudokuuu/encoder";
import { AppIconButton } from "@suuudokuuu/ui";
import LucideSwords from "lucide-react-native/icons/swords";

import { ShareIconConstant } from "../../@generic/constant/share-icon.constant.ts";
import { useShareGameState } from "../../game/hook/use-share-game-state.hook.ts";
import { ReplayShareActionSelectorsEnum } from "../enum/replay-share-action-selectors.enum.ts";
import { ReplayShareActionStyles as styles } from "../style/replay-share-action.style.ts";

import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly gameState: CurrentRunType;
}

export const ReplayShareAction = ({ gameState }: Props) => {
  const { t } = useLingui();
  const { isChallengeRun } = gameState;
  const handlePress = useShareGameState(
    isChallengeRun ? SharedPayloadKindEnum.Challenge : SharedPayloadKindEnum.Puzzle,
    gameState,
  );
  const accessibilityLabel = isChallengeRun ? t`Challenge` : t`Share puzzle`;
  const ShareIcon = isChallengeRun ? LucideSwords : ShareIconConstant;

  return (
    <AppIconButton
      accessibilityLabel={accessibilityLabel}
      icon={ShareIcon}
      onPress={handlePress}
      size="sm"
      style={styles.button}
      testID={ReplayShareActionSelectorsEnum.Button}
    />
  );
};
