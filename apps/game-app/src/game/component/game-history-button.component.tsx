import { AppIconButton } from "@suuudokuuu/ui";

import type { LucideIcon } from "lucide-react-native";
import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly accessibilityLabel: string;
  readonly icon: LucideIcon;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
  readonly sizeStyle: StyleProp<ViewStyle>;
  readonly testID: string;
}

export const GameHistoryButton = ({
  accessibilityLabel,
  icon,
  isDisabled,
  onPress,
  sizeStyle,
  testID,
}: Props) => (
  <AppIconButton
    accessibilityLabel={accessibilityLabel}
    disabled={isDisabled}
    hitSlop={10}
    icon={icon}
    onPress={onPress}
    style={sizeStyle}
    testID={testID}
  />
);
