import { HintLevelEnum } from '@suuudokuuu/field-core';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { emptyFn } from '@rnw-community/shared';

import { runCurrentRunCommand } from './run-current-run-command.util.ts';

import type { FieldEngine, StepScriptInterface } from '@suuudokuuu/field-core';

export const gameStartHintStepScript = (engine: FieldEngine, stepScript: StepScriptInterface): void => {
    if (stepScript.technique === SolutionTechniqueEnum.Guess) {
        engine.startStepScript(stepScript);
    } else {
        engine.startStepScript(stepScript, HintLevelEnum.TECHNIQUE);
    }

    void runCurrentRunCommand(currentRunService => currentRunService.openHint(stepScript.technique)).catch(emptyFn);
};
