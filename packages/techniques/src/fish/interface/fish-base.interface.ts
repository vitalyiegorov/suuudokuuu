import type { LineType } from '../../@generic/type/line.type';

export interface FishBaseInterface {
    readonly unitPositions: readonly number[];
    readonly baseType: LineType;
    readonly coverType: LineType;
    readonly value: number;
}
