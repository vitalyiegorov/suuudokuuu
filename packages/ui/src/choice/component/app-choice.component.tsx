import { type StyleProp, View, type ViewStyle } from "react-native";

import { AppChoiceStyles as styles } from "../style/app-choice.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly accessibilityLabel?: string;
  readonly children: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
}

export const AppChoice = ({ accessibilityLabel, children, style }: Props) => {
  const groupStyles = [styles.group, style];

  return (
    <View accessibilityLabel={accessibilityLabel} role="group" style={groupStyles}>
      {children}
    </View>
  );
};
