import { useLingui } from "@lingui/react/macro";
import { AppIconButton } from "@suuudokuuu/ui";
import LucideGrid3x3 from "lucide-react-native/icons/grid-3x3";
import { use } from "react";

import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { GameContext } from "../context/game.context.ts";
import { AutoCandidatesButtonSelectorsEnum } from "../enum/auto-candidates-button-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { gameToggleAutoCandidates } from "../util/game-toggle-auto-candidates.util.ts";

import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly sizeStyle: StyleProp<ViewStyle>;
}

export const AutoCandidatesButton = ({ sizeStyle }: Props) => {
  const { t } = useLingui();
  const { engine } = use(GameContext);
  const snapshot = useGameSnapshot();

  const handleCandidates = () => {
    gameToggleAutoCandidates(engine);
  };

  const buttonVariant = snapshot.showAutoCandidates ? "primary" : "secondary";
  const autoCandidatesAccessibilityState = { checked: snapshot.showAutoCandidates };

  return (
    <AppIconButton
      accessibilityLabel={t`Show all candidates`}
      accessibilityRole="togglebutton"
      accessibilityState={autoCandidatesAccessibilityState}
      {...getWebButtonStateProps(autoCandidatesAccessibilityState)}
      icon={LucideGrid3x3}
      onPress={handleCandidates}
      style={sizeStyle}
      testID={AutoCandidatesButtonSelectorsEnum.Root}
      variant={buttonVariant}
    />
  );
};
