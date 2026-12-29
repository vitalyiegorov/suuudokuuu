import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { use } from "react";
import { Text, View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ChallengeStatTileStyles as styles } from "../style/challenge-stat-tile.style.ts";

import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly children: ReactNode;
  readonly count?: number;
  readonly label: string;
  readonly testID: string;
  readonly tileStyle?: StyleProp<ViewStyle>;
}

export const ChallengeStatTile = ({ children, count, label, testID, tileStyle }: Props) => {
  const { theme } = use(ThemeContext);

  const tileStyles = [
    styles.tile,
    { backgroundColor: theme.colors.surface.group, borderColor: theme.colors.surface.border },
    tileStyle,
  ];
  const labelStyle = [styles.label, { color: theme.colors.text.primary }];
  const countStyle = [styles.count, { color: theme.colors.text.hint }];

  return (
    <View style={styles.column} testID={testID}>
      <View style={tileStyles}>{children}</View>
      <Text
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        numberOfLines={2}
        style={labelStyle}
      >
        {label}
      </Text>
      {isDefined(count) ? (
        <Text
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          style={countStyle}
          testID={`${testID}.Count`}
        >
          {`×${count}`}
        </Text>
      ) : null}
    </View>
  );
};
