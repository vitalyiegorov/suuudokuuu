import { SolverInvalidGridNotice } from "./solver-invalid-grid-notice.component.tsx";
import { SolverSolution } from "./solver-solution.component.tsx";
import { SolverUniquenessNotice } from "./solver-uniqueness-notice.component.tsx";

import type { SolverOutcomeType } from "../type/solver-outcome.type.ts";

interface Props {
  outcome: SolverOutcomeType;
  selectedStepIndex: number | null;
  onSelectStep: (index: number | null) => void;
}

export const SolverOutcome = ({ onSelectStep, outcome, selectedStepIndex }: Props) => {
  if (outcome.kind === "solved") {
    return (
      <SolverSolution
        onSelectStep={onSelectStep}
        selectedStepIndex={selectedStepIndex}
        solution={outcome}
      />
    );
  }

  if (outcome.kind === "invalid-grid") {
    return <SolverInvalidGridNotice conflict={outcome.conflict} />;
  }

  return <SolverUniquenessNotice failure={outcome} />;
};
