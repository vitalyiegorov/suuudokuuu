import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { AppText } from "../../text/component/app-text.component.tsx";
import { getLongestWordLength } from "../../text/util/get-longest-word-length.util.ts";
import { AppTileStyles as styles } from "../style/app-tile.style.ts";

import type { ReactNode } from "react";

const AcronymHyphenPattern = /\b([A-Z]{1,3})-/gu;

interface Props {
  readonly children: ReactNode;
  readonly count?: number;
  readonly label: string;
  readonly testID: string;
}

export const AppTile = ({ children, count, label, testID }: Props) => (
  <View style={styles.column} testID={testID}>
    <View style={styles.tile}>{children}</View>
    <AppText
      accessibilityLabel={label}
      style={styles.label(getLongestWordLength(label))}
      variant="overline"
    >
      {label.replace(AcronymHyphenPattern, "$1\u2011").replaceAll("-", "-\u200B")}
    </AppText>
    {isDefined(count) && (
      <AppText style={styles.count} testID={`${testID}.Count`} tone="hint" variant="overline">
        {`×${count}`}
      </AppText>
    )}
  </View>
);
