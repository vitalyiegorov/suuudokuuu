import { isDefined } from "@rnw-community/shared";

import { AppIconButtonStyles } from "../style/app-icon-button.style.ts";
import { appButtonGetTextColor } from "../util/app-button-get-text-color.util.ts";

import { AppButtonFrame } from "./app-button-frame.component.tsx";
import { AppButtonIcon } from "./app-button-icon.component.tsx";

import type { UnistylesThemeInterface } from "@suuudokuuu/theme";
import type { LucideIcon } from "lucide-react-native";
import type { ComponentProps, ReactNode } from "react";

const IconSize = 24;

interface Props extends Omit<ComponentProps<typeof AppButtonFrame>, "children"> {
  readonly accessibilityLabel: string;
  readonly children?: ReactNode;
  readonly icon?: LucideIcon;
}

export const AppIconButton = ({
  children,
  icon,
  size = "md",
  style,
  variant = "secondary",
  ...props
}: Props) => {
  const styles = AppIconButtonStyles.useVariants({ size });

  const buttonStyles = [styles.button, style];
  const getIconProps = (theme: UnistylesThemeInterface) => ({
    color: appButtonGetTextColor(theme, variant),
  });

  return (
    <AppButtonFrame {...props} size={size} style={buttonStyles} variant={variant}>
      {isDefined(icon) ? (
        <AppButtonIcon icon={icon} size={IconSize} uniProps={getIconProps} />
      ) : (
        children
      )}
    </AppButtonFrame>
  );
};
