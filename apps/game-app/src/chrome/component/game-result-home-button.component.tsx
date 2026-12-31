import { AppIconButton } from "@suuudokuuu/ui";
import { useRouter } from "expo-router";
import LucideHouse from "lucide-react-native/icons/house";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { useHardwareBack } from "../hook/use-hardware-back.hook.ts";

interface Props {
  readonly accessibilityLabel: string;
  readonly testID: string;
  readonly onPress?: () => void;
}

export const GameResultHomeButton = ({ accessibilityLabel, onPress, testID }: Props) => {
  const router = useRouter();

  const handlePress = () => {
    onPress?.();
    router.dismissTo(HomeHrefConstant);
  };

  useHardwareBack(handlePress);

  return (
    <AppIconButton
      accessibilityLabel={accessibilityLabel}
      icon={LucideHouse}
      onPress={handlePress}
      testID={testID}
    />
  );
};
