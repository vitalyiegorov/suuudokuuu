import { StepScriptStepKindEnum } from "@suuudokuuu/field-core";
import { ChainLinkEnum } from "@suuudokuuu/techniques";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";
import { useState } from "react";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { HintVisibleLinkCountConstant } from "../constant/hint-visible-link-count.constant.ts";
import { HintStepNarrationSelectorsEnum } from "../enum/hint-step-narration-selectors.enum.ts";
import { HintChainBlocksStyles as styles } from "../style/hint-chain-blocks.style.ts";
import { gameGetHiddenProps } from "../util/game-get-hidden-props.util.ts";
import { gameGetWitnessCandidates } from "../util/game-get-witness-candidates.util.ts";

import { HintChainBlock } from "./hint-chain-block.component.tsx";
import { HintChainOutcome } from "./hint-chain-outcome.component.tsx";

import type {
  StepScriptBranchStepInterface,
  StepScriptChainStepInterface,
} from "@suuudokuuu/field-core";
import type { LayoutChangeEvent } from "react-native";

const branchArrow = "→";
const truncatedChainMarker = "…";
const chainLinkSymbols: Record<ChainLinkEnum, string> = {
  [ChainLinkEnum.STRONG]: "=",
  [ChainLinkEnum.WEAK]: "−",
};

interface Props {
  readonly step: StepScriptBranchStepInterface | StepScriptChainStepInterface;
  readonly revealedImplicationCount: number;
}

export const HintChainBlocks = ({ step, revealedImplicationCount }: Props) => {
  const [isOldestLinkClipped, setIsOldestLinkClipped] = useState(false);
  const candidates = gameGetWitnessCandidates(step);
  const linkCount = candidates.length - 1;
  const revealedLinkCount = Math.min(revealedImplicationCount, linkCount);
  const firstVisibleIndex = Math.max(revealedLinkCount - HintVisibleLinkCountConstant, 0);
  const newestFirstCandidates = candidates
    .slice(firstVisibleIndex, revealedLinkCount + 1)
    .toReversed();
  const isOutcomeVisible =
    step.kind === StepScriptStepKindEnum.SHOW_BRANCH && revealedLinkCount === linkCount;

  const isTruncated = firstVisibleIndex > 0 || isOldestLinkClipped;

  const handleOldestLinkLayout = (event: LayoutChangeEvent) => {
    setIsOldestLinkClipped(event.nativeEvent.layout.y > 0);
  };

  return (
    <View
      style={styles.chain}
      testID={HintStepNarrationSelectorsEnum.CHAIN_BLOCKS}
      {...gameGetHiddenProps(true)}
    >
      {isTruncated ? (
        <AppText
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          tone="hint"
          variant="captionStrong"
        >
          {truncatedChainMarker}
        </AppText>
      ) : null}
      <View style={styles.newestLinks}>
        {isOutcomeVisible ? <HintChainOutcome outcome={step.branch.outcome} /> : null}
        {newestFirstCandidates.map((candidate, index) => {
          const candidateIndex = revealedLinkCount - index;
          const nextLink = candidates[candidateIndex + 1]?.link;
          const linkSymbol = isDefined(nextLink) ? chainLinkSymbols[nextLink] : branchArrow;
          const isLastBlock = index === 0 && !isOutcomeVisible;
          const blockStyle = index === 0 ? null : styles.earlierBlock;

          return (
            <HintChainBlock
              candidate={candidate}
              key={`${candidate.cell.y}-${candidate.cell.x}-${candidate.value}-${candidateIndex}`}
              style={blockStyle}
              {...(candidateIndex === firstVisibleIndex && { onLayout: handleOldestLinkLayout })}
            >
              {isLastBlock ? null : linkSymbol}
            </HintChainBlock>
          );
        })}
      </View>
    </View>
  );
};
