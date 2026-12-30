import { View } from "react-native";

import { AppDividerStyles as styles } from "../style/app-divider.style.ts";

interface Props {
  readonly inset?: "both" | "none" | "start";
}

export const AppDivider = ({ inset = "start" }: Props) => {
  styles.useVariants({ inset });

  return <View style={styles.divider} />;
};
