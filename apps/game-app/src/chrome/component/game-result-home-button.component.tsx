import LucideHouse from "lucide-react-native/icons/house";
import { use } from "react";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";

import { GlassIconButton } from "./glass-icon-button.component.tsx";

import type { ComponentProps } from "react";

interface Props {
  readonly accessibilityLabel: string;
  readonly testID: string;
  readonly onPress?: ComponentProps<typeof GlassIconButton>["onPress"];
}

export const GameResultHomeButton = ({ accessibilityLabel, onPress, testID }: Props) => {
  const { theme } = use(ThemeContext);

  return (
    <GlassIconButton
      accessibilityLabel={accessibilityLabel}
      dismissTo
      href={HomeHrefConstant}
      onPress={onPress}
      testID={testID}
    >
      <LucideHouse color={theme.colors.surface.raisedText} />
    </GlassIconButton>
  );
};
