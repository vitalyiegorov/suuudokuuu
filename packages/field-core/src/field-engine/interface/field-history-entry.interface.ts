import type { FieldHistoryStateInterface } from './field-history-state.interface.ts';

export interface FieldHistoryEntryInterface {
    readonly previous: FieldHistoryStateInterface;
    readonly next: FieldHistoryStateInterface;
}
