import { AppIconButton } from "@suuudokuuu/ui";
import { useRouter } from "expo-router";
import LucideHouse from "lucide-react-native/icons/house";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";

import type { GestureResponderEvent, PressableProps } from "react-native";

interface Props {
  readonly accessibilityLabel: string;
  readonly testID: string;
  readonly onPress?: PressableProps["onPress"];
}

export const GameResultHomeButton = ({ accessibilityLabel, onPress, testID }: Props) => {
  const router = useRouter();

  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event);
    router.dismissTo(HomeHrefConstant);
  };

  return (
    <AppIconButton
      accessibilityLabel={accessibilityLabel}
      icon={LucideHouse}
      onPress={handlePress}
      testID={testID}
    />
  );
};
