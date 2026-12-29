import { AppSurfaceCard } from "@suuudokuuu/ui";

import { DailyCardStyles as styles } from "../style/daily-card.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

export const DailyCard = ({ children }: Props) => (
  <AppSurfaceCard style={styles.card}>{children}</AppSurfaceCard>
);
