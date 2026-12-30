import { SharedPayloadKindEnum } from "@suuudokuuu/encoder";
import { AppButton } from "@suuudokuuu/ui";
import LucideSwords from "lucide-react-native/icons/swords";

import { useShareGameState } from "../../game/hook/use-share-game-state.hook.ts";

import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly gameState: CurrentRunType;
  readonly text: string;
}

export const ChallengeShareButton = ({ gameState, text }: Props) => {
  const handlePress = useShareGameState(SharedPayloadKindEnum.Challenge, gameState);

  return <AppButton icon={LucideSwords} onPress={handlePress} text={text} />;
};
