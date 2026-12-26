import type { ValueGroupInterface } from './value-group.interface.ts';

export interface AlmostLockedSetInterface {
    readonly cellIndexes: readonly number[];
    readonly valueGroups: readonly ValueGroupInterface[];
}
