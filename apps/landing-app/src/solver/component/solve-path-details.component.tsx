import { SolvePathList } from "./solve-path-list.component.tsx";

import type { SolverStepInterface } from "../interface/solver-step.interface.ts";

interface Props {
  steps: readonly SolverStepInterface[];
}

export const SolvePathDetails = ({ steps }: Props) => (
  <details>
    <summary>Show all {steps.length} steps</summary>
    <SolvePathList steps={steps} />
  </details>
);
