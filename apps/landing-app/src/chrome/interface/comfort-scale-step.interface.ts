import type { ComfortScaleStepEnum } from '../enum/comfort-scale-step.enum.ts';

export interface ComfortScaleStepInterface {
    id: ComfortScaleStepEnum;
    symbol: string;
    scale: number;
}
