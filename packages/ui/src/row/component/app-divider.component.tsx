import { View } from "react-native";

import { AppDividerStyles } from "../style/app-divider.style.ts";

interface Props {
  readonly inset?: "both" | "none" | "start";
}

export const AppDivider = ({ inset = "start" }: Props) => {
  const styles = AppDividerStyles.useVariants({ inset });

  return <View style={styles.divider} />;
};
