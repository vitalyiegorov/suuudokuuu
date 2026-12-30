import { type StyleProp, View, type ViewStyle } from "react-native";

import { AppCardStyles as styles } from "../style/app-card.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string | undefined;
}

export const AppCard = ({ children, style, testID }: Props) => {
  const cardStyles = [styles.card, style];

  return (
    <View style={cardStyles} testID={testID}>
      <View style={styles.fill} />
      {children}
    </View>
  );
};
