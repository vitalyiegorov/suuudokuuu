import { SharedPayloadKindEnum } from "@suuudokuuu/encoder";
import LucideSwords from "lucide-react-native/icons/swords";

import { AppLinkButton } from "../../chrome/component/app-link-button.component.tsx";
import { useShareGameState } from "../../game/hook/use-share-game-state.hook.ts";

import type { CurrentRunType } from "@suuudokuuu/progress";
import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly gameState: CurrentRunType;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
  readonly text: string;
}

export const ChallengeShareButton = ({ gameState, style, testID, text }: Props) => {
  const handlePress = useShareGameState(SharedPayloadKindEnum.Challenge, gameState);

  return (
    <AppLinkButton
      icon={LucideSwords}
      onPress={handlePress}
      style={style}
      testID={testID}
      text={text}
    />
  );
};
