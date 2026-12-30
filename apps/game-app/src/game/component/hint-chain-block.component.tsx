import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { isNotEmptyString } from "@rnw-community/shared";

import { HintChainBlocksStyles as styles } from "../style/hint-chain-blocks.style.ts";
import { gameGetCellName } from "../util/game-get-cell-name.util.ts";

import type { ChainCandidateInterface } from "@suuudokuuu/techniques";
import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly candidate: Pick<ChainCandidateInterface, "cell" | "value">;
  readonly operator?: "=" | "≠";
  readonly style?: StyleProp<ViewStyle>;
  readonly children?: string | null;
}

export const HintChainBlock = ({ candidate, operator = "=", style, children }: Props) => {
  const blockStyles = [styles.block, style];
  const label = `${gameGetCellName(candidate.cell)} ${operator} ${candidate.value}`;
  const hasArrow = isNotEmptyString(children);

  return (
    <View style={styles.link}>
      {hasArrow ? (
        <AppText tone="hint" variant="caption">
          {children}
        </AppText>
      ) : null}
      <View style={blockStyles}>
        <AppText style={styles.blockText} variant="captionStrong">
          {label}
        </AppText>
      </View>
    </View>
  );
};
