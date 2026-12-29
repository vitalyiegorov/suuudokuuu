import { type StyleProp, View, type ViewStyle } from "react-native";

import { AppSurfaceCardStyles as styles } from "../style/app-surface-card.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly size?: "compact" | "spacious";
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
  readonly variant?: "default" | "muted";
}

export const AppSurfaceCard = ({
  children,
  size = "compact",
  style,
  testID,
  variant = "default",
}: Props) => {
  styles.useVariants({ size, ...(variant !== "default" && { variant }) });
  const cardStyles = [styles.card, style];

  return (
    <View style={cardStyles} testID={testID}>
      <View style={styles.fill} />
      {children}
    </View>
  );
};
