import { StepScriptStepKindEnum } from '../enum/step-script-step-kind.enum.ts';

import type { StepScriptStepType } from '../type/step-script-step.type.ts';

export const getStepLinkCount = (step: StepScriptStepType): number => {
    if (step.kind === StepScriptStepKindEnum.SHOW_BRANCH) {
        return step.branch.implications.length;
    }

    return step.kind === StepScriptStepKindEnum.SHOW_CHAIN ? step.chain.length - 1 : 0;
};
