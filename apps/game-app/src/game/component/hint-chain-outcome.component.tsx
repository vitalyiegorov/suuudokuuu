import { ForcingOutcomeKindEnum } from "@suuudokuuu/techniques";

import { HintChainBlock } from "./hint-chain-block.component.tsx";
import { HintChainContradiction } from "./hint-chain-contradiction.component.tsx";

import type { ForcingOutcomeType } from "@suuudokuuu/techniques";

interface Props {
  readonly outcome: ForcingOutcomeType;
}

export const HintChainOutcome = ({ outcome }: Props) => {
  if (outcome.kind === ForcingOutcomeKindEnum.COMMON_PLACEMENT) {
    return <HintChainBlock candidate={outcome} />;
  }

  if (outcome.kind === ForcingOutcomeKindEnum.COMMON_ELIMINATIONS) {
    return outcome.eliminations
      .toReversed()
      .map((candidate) => (
        <HintChainBlock
          candidate={candidate}
          key={`${candidate.cell.y}-${candidate.cell.x}-${candidate.value}`}
          operator="≠"
        />
      ));
  }

  return <HintChainContradiction outcome={outcome} />;
};
