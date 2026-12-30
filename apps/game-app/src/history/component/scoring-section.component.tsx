import { AppSection } from "@suuudokuuu/ui";
import { View } from "react-native";

import { ScoringScreenStyles as styles } from "../style/scoring-screen.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly title: string;
}

export const ScoringSection = ({ children, title }: Props) => (
  <AppSection title={title}>
    <View style={styles.section}>{children}</View>
  </AppSection>
);
