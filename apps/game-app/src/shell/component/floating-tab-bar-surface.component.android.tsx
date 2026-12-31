import { AppCard } from "@suuudokuuu/ui";

import { FloatingTabBarSurfaceStyles as styles } from "../style/floating-tab-bar-surface.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

export const FloatingTabBarSurface = ({ children }: Props) => (
  <AppCard style={styles.pill}>{children}</AppCard>
);
