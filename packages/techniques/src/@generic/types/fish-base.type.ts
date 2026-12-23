import type { LineType } from './line.type';

export interface FishBaseType {
    readonly unitPositions: readonly number[];
    readonly baseType: LineType;
    readonly coverType: LineType;
    readonly value: number;
}
