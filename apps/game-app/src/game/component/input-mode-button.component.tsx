import { useLingui } from "@lingui/react/macro";
import LucidePencil from "lucide-react-native/icons/pencil";
import { use } from "react";

import { AppIconButton } from "../../chrome/component/app-icon-button.component.tsx";
import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameContext } from "../context/game.context.ts";
import { InputModeButtonSelectorsEnum } from "../enum/input-mode-button-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { gameToggleInputMode } from "../util/game-toggle-input-mode.util.ts";

import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly sizeStyle: StyleProp<ViewStyle>;
}

export const InputModeButton = ({ sizeStyle }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const { engine } = use(GameContext);
  const { inputMode, isMarkMode } = useGameSnapshot();

  const handleToggle = () => {
    gameToggleInputMode(engine);
  };

  const isCandidateMode = inputMode === "candidate" && !isMarkMode;
  const isActive = !isCandidateMode;
  const buttonVariant = isActive ? "inverted" : "primary";
  const iconColor = isActive ? theme.colors.surface.raisedText : theme.colors.inkText;
  const inputModeAccessibilityState = { checked: isCandidateMode };

  return (
    <AppIconButton
      accessibilityLabel={t`Notes mode`}
      accessibilityRole="togglebutton"
      accessibilityState={inputModeAccessibilityState}
      {...getWebButtonStateProps(inputModeAccessibilityState)}
      hitSlop={12}
      onPress={handleToggle}
      style={sizeStyle}
      testID={InputModeButtonSelectorsEnum.Root}
      variant={buttonVariant}
    >
      <LucidePencil color={iconColor} />
    </AppIconButton>
  );
};
