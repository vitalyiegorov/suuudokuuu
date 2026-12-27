import { clampUnit } from './clamp-unit.util.ts';

export const smoothBetween = (from: number, to: number, value: number): number => {
    const unit = clampUnit((value - from) / (to - from));

    return unit * unit * (3 - 2 * unit);
};
