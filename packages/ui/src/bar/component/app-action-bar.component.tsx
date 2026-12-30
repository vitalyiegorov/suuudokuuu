import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { AppActionBarStyles as styles } from "../style/app-action-bar.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly left?: ReactNode;
  readonly right?: ReactNode;
}

export const AppActionBar = ({ children, left, right }: Props) => (
  <View style={styles.bar}>
    {isDefined(left) && <View style={styles.side}>{left}</View>}
    <View style={styles.main}>{children}</View>
    {isDefined(right) && <View style={styles.side}>{right}</View>}
  </View>
);
