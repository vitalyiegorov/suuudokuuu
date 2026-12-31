import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { AppText } from "../../text/component/app-text.component.tsx";
import { getLongestWordLength } from "../../text/util/get-longest-word-length.util.ts";
import { AppTileStyles as styles } from "../style/app-tile.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly count?: number;
  readonly label: string;
  readonly testID: string;
}

export const AppTile = ({ children, count, label, testID }: Props) => {
  const hasCount = isDefined(count);
  const labelStyles = [styles.labelRow, hasCount && styles.countedLabel];

  return (
    <View style={styles.column} testID={testID}>
      <View style={styles.tile}>{children}</View>
      <View style={labelStyles}>
        <AppText
          numberOfLines={2}
          style={styles.label(getLongestWordLength(label))}
          variant="overline"
        >
          {label}
        </AppText>
      </View>
      {hasCount && (
        <AppText style={styles.count} testID={`${testID}.Count`} tone="hint" variant="overline">
          {`×${count}`}
        </AppText>
      )}
    </View>
  );
};
