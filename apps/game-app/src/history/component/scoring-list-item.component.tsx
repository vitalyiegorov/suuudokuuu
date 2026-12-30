import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { ScoringScreenStyles as styles } from "../style/scoring-screen.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

export const ScoringListItem = ({ children }: Props) => (
  <View accessible style={styles.listItem}>
    <AppText>•</AppText>
    <AppText style={styles.listItemText}>{children}</AppText>
  </View>
);
