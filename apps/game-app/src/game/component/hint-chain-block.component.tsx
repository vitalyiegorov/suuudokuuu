import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { isNotEmptyString } from "@rnw-community/shared";

import { HintChainBlocksStyles as styles } from "../style/hint-chain-blocks.style.ts";
import { gameGetCellName } from "../util/game-get-cell-name.util.ts";

import type { ChainCandidateInterface } from "@suuudokuuu/techniques";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";

interface Props extends Pick<ViewProps, "onLayout"> {
  readonly candidate: Pick<ChainCandidateInterface, "cell" | "value">;
  readonly operator?: "=" | "≠";
  readonly style?: StyleProp<ViewStyle>;
  readonly children?: string | null;
}

export const HintChainBlock = ({ candidate, operator = "=", style, children, onLayout }: Props) => {
  const blockStyles = [styles.block, style];
  const label = `${gameGetCellName(candidate.cell)}${operator}${candidate.value}`;
  const hasSymbol = isNotEmptyString(children);

  return (
    <View onLayout={onLayout} style={styles.link}>
      <View style={blockStyles}>
        <AppText
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          style={styles.blockText}
          variant="captionStrong"
        >
          {label}
        </AppText>
      </View>
      {hasSymbol ? (
        <AppText
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          tone="hint"
          variant="caption"
        >
          {children}
        </AppText>
      ) : null}
    </View>
  );
};
