import { useLingui } from "@lingui/react/macro";
import { AppIconButton } from "@suuudokuuu/ui";
import { use } from "react";

import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameContext } from "../context/game.context.ts";
import { MarkModeButtonSelectorsEnum } from "../enum/mark-mode-button-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { gameGetTooltipRef } from "../util/game-get-tooltip-ref.util.ts";
import { gameToggleMarkMode } from "../util/game-toggle-mark-mode.util.ts";

import { MarkModeIcon } from "./mark-mode-icon.component.tsx";

import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly sizeStyle: StyleProp<ViewStyle>;
}

export const MarkModeButton = ({ sizeStyle }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const { engine } = use(GameContext);
  const { isMarkMode } = useGameSnapshot();

  const handleToggle = () => {
    gameToggleMarkMode(engine);
  };

  const label = t`Color marks`;
  const accessibilityState = { checked: isMarkMode };
  const buttonVariant = isMarkMode ? "primary" : "secondary";
  const iconColor = isMarkMode ? theme.colors.inkText : theme.colors.surface.raisedText;

  const tooltipRef = gameGetTooltipRef(`${label} (C)`);

  return (
    <AppIconButton
      accessibilityLabel={label}
      accessibilityRole="togglebutton"
      accessibilityState={accessibilityState}
      {...getWebButtonStateProps(accessibilityState)}
      aria-keyshortcuts="C"
      hitSlop={10}
      onPress={handleToggle}
      ref={tooltipRef}
      style={sizeStyle}
      testID={MarkModeButtonSelectorsEnum.Root}
      variant={buttonVariant}
    >
      <MarkModeIcon color={iconColor} isActive={isMarkMode} />
    </AppIconButton>
  );
};
