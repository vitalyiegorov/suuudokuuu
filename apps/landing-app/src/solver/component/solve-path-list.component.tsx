import { SolvePathStep } from './solve-path-step.component.tsx';

import type { SolverStepInterface } from '../interface/solver-step.interface.ts';

interface Props {
    steps: readonly SolverStepInterface[];
}

export const SolvePathList = ({ steps }: Props) => (
    <ol className="solve-path">
        {steps.map(step => (
            <SolvePathStep key={step.index} step={step} />
        ))}
    </ol>
);
