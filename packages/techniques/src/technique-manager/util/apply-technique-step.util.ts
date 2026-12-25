import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';

export const applyTechniqueStep = (context: CandidateContext, step: TechniqueResultInterface): CandidateContext => {
    const eliminatedContext = context.withEliminations(step.eliminations);

    return step.kind === 'placement' ? eliminatedContext.withPlacement(step.cell, step.value) : eliminatedContext;
};
