import { useLingui } from "@lingui/react/macro";
import { SharedPayloadKindEnum } from "@suuudokuuu/encoder";
import { AppIconButton } from "@suuudokuuu/ui";

import { ShareIconConstant } from "../../@generic/constant/share-icon.constant.ts";
import { useShareGameState } from "../../game/hook/use-share-game-state.hook.ts";
import { decodeSharedGameState } from "../../game/util/decode-shared-game-state.util.ts";
import { DailyShareButtonSelectorsEnum } from "../enum/daily-share-button-selectors.enum.ts";

interface Props {
  readonly encodedState: string;
}

export const DailyShareButton = ({ encodedState }: Props) => {
  const { t } = useLingui();
  const handleShare = useShareGameState(
    SharedPayloadKindEnum.Puzzle,
    decodeSharedGameState(encodedState).gameState,
  );

  return (
    <AppIconButton
      accessibilityLabel={t`Share puzzle`}
      icon={ShareIconConstant}
      onPress={handleShare}
      size="sm"
      testID={DailyShareButtonSelectorsEnum.Button}
      variant="primary"
    />
  );
};
