import { useLingui } from "@lingui/react/macro";
import { SharedPayloadKindEnum } from "@suuudokuuu/encoder";
import { AppIconButton } from "@suuudokuuu/ui";

import { ShareIconConstant } from "../../@generic/constant/share-icon.constant.ts";
import { useShareGameState } from "../hook/use-share-game-state.hook.ts";

import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly gameState: CurrentRunType;
  readonly testID: string;
}

export const PuzzleShareButton = ({ gameState, testID }: Props) => {
  const { t } = useLingui();
  const handlePress = useShareGameState(SharedPayloadKindEnum.Puzzle, gameState);

  return (
    <AppIconButton
      accessibilityLabel={t`Share puzzle`}
      icon={ShareIconConstant}
      onPress={handlePress}
      testID={testID}
    />
  );
};
