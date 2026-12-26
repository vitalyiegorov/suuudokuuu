import type { ComfortScaleStepEnum } from '../enums/comfort-scale-step.enum.ts';

export interface ComfortScaleStepInterface {
    id: ComfortScaleStepEnum;
    symbol: string;
    scale: number;
}
