import { ComfortScaleStepEnum } from '../enum/comfort-scale-step.enum.ts';

import type { ComfortScaleStepInterface } from '../interface/comfort-scale-step.interface.ts';

export const COMFORT_SCALE = {
    CSS_PROPERTY: '--landing-scale',
    STORAGE_KEY: 'suuudokuuu-landing-comfort-scale',
    STEPS: [
        { id: ComfortScaleStepEnum.DEFAULT, symbol: 'A', scale: 1 },
        { id: ComfortScaleStepEnum.LARGE, symbol: 'A+', scale: 1.15 },
        { id: ComfortScaleStepEnum.LARGEST, symbol: 'A++', scale: 1.3 }
    ] satisfies readonly [ComfortScaleStepInterface, ...ComfortScaleStepInterface[]]
} as const;
