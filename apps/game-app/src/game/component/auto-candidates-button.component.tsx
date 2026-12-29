import { useLingui } from "@lingui/react/macro";
import LucideGrid3x3 from "lucide-react-native/icons/grid-3x3";
import { use } from "react";

import { AppIconButton } from "../../chrome/component/app-icon-button.component.tsx";
import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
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
  const { theme } = use(ThemeContext);
  const { engine } = use(GameContext);
  const snapshot = useGameSnapshot();

  const handleCandidates = () => {
    gameToggleAutoCandidates(engine);
  };

  const isActive = !snapshot.showAutoCandidates;
  const buttonVariant = isActive ? "inverted" : "primary";
  const iconColor = isActive ? theme.colors.surface.raisedText : theme.colors.inkText;
  const autoCandidatesAccessibilityState = { checked: snapshot.showAutoCandidates };

  return (
    <AppIconButton
      accessibilityLabel={t`Show all candidates`}
      accessibilityRole="togglebutton"
      accessibilityState={autoCandidatesAccessibilityState}
      {...getWebButtonStateProps(autoCandidatesAccessibilityState)}
      onPress={handleCandidates}
      style={sizeStyle}
      testID={AutoCandidatesButtonSelectorsEnum.Root}
      variant={buttonVariant}
    >
      <LucideGrid3x3 color={iconColor} />
    </AppIconButton>
  );
};
