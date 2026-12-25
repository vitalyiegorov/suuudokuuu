import type { ValueGroupInterface } from './value-group.interface';

export interface AlmostLockedSetInterface {
    readonly cellIndexes: readonly number[];
    readonly valueGroups: readonly ValueGroupInterface[];
}
