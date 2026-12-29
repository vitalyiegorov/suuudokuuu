import { useLingui } from "@lingui/react/macro";
import { SharedPayloadKindEnum } from "@suuudokuuu/encoder";
import { use } from "react";

import { ShareIconConstant } from "../../@generic/constant/share-icon.constant.ts";
import { GlassIconButton } from "../../chrome/component/glass-icon-button.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { useShareGameState } from "../hook/use-share-game-state.hook.ts";

import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly gameState: CurrentRunType;
  readonly testID: string;
}

export const PuzzleShareButton = ({ gameState, testID }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const handlePress = useShareGameState(SharedPayloadKindEnum.Puzzle, gameState);

  return (
    <GlassIconButton accessibilityLabel={t`Share puzzle`} onPress={handlePress} testID={testID}>
      <ShareIconConstant color={theme.colors.surface.raisedText} />
    </GlassIconButton>
  );
};
