import { View } from "react-native";

import { AppPressable } from "../../press/component/app-pressable.component.tsx";
import { AppButtonFrameStyles } from "../style/app-button-frame.style.ts";
import { appButtonGetTextColor } from "../util/app-button-get-text-color.util.ts";

import { AppButtonLoader } from "./app-button-loader.component.ts";

import type { AppButtonVariantType } from "../type/app-button-variant.type.ts";
import type { UnistylesThemeInterface } from "@suuudokuuu/theme";
import type { ComponentProps, ReactNode } from "react";

interface Props extends Omit<
  ComponentProps<typeof AppPressable>,
  "children" | "focusRing" | "pressEffect"
> {
  readonly children: ReactNode;
  readonly isLoading?: boolean;
  readonly size?: "lg" | "md" | "sm";
  readonly variant?: AppButtonVariantType;
}

export const AppButtonFrame = ({
  accessibilityState,
  children,
  disabled,
  isLoading = false,
  size = "md",
  style,
  variant = "primary",
  ...props
}: Props) => {
  const styles = AppButtonFrameStyles.useVariants({ size, variant });

  const isDisabled = isLoading || disabled === true;
  const buttonState = {
    ...accessibilityState,
    busy: isLoading,
    disabled: isDisabled || accessibilityState?.disabled === true,
  };
  const frameStyles = [styles.frame, style];
  const contentStyles = [styles.content, isLoading && styles.hidden];
  const getLoaderProps = (theme: UnistylesThemeInterface) => ({
    color: appButtonGetTextColor(theme, variant),
  });

  return (
    <AppPressable
      accessibilityRole="button"
      {...props}
      accessibilityState={buttonState}
      aria-busy={isLoading}
      pressEffect="shrink"
      style={frameStyles}
      {...(isDisabled && { disabled: true })}
    >
      <View collapsable={false} pointerEvents="none" style={contentStyles}>
        {children}
      </View>
      {isLoading && (
        <View pointerEvents="none" style={styles.loader}>
          <AppButtonLoader uniProps={getLoaderProps} />
        </View>
      )}
    </AppPressable>
  );
};
