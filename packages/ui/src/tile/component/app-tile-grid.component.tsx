import { View } from "react-native";

import { AppTileGridStyles as styles } from "../style/app-tile-grid.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly testID?: string;
}

export const AppTileGrid = ({ children, testID }: Props) => (
  <View style={styles.grid} testID={testID}>
    {children}
  </View>
);
