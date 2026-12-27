import { AppButton, type AppButtonVariantType } from "@suuudokuuu/ui";

import { HomeScreenStartButtonEmber } from "./home-screen-start-button-ember.component.tsx";

import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly children: ReactNode;
  readonly isLoading: boolean;
  readonly onPress: () => void;
  readonly style: StyleProp<ViewStyle>;
  readonly testID: string;
  readonly variant: AppButtonVariantType;
}

export const HomeScreenStartButton = ({
  children,
  isLoading,
  onPress,
  style,
  testID,
  variant,
}: Props) => {
  if (variant === "dangerFilled" || variant === "boardSelected") {
    return (
      <HomeScreenStartButtonEmber
        isLoading={isLoading}
        onPress={onPress}
        style={style}
        testID={testID}
        variant={variant}
      >
        {children}
      </HomeScreenStartButtonEmber>
    );
  }

  return (
    <AppButton
      isLoading={isLoading}
      onPress={onPress}
      size="large"
      style={style}
      testID={testID}
      variant={variant}
    >
      {children}
    </AppButton>
  );
};
