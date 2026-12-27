import type { FieldHistoryEntryInterface } from '../interface/field-history-entry.interface.ts';
import type { FieldHistoryStateInterface } from '../interface/field-history-state.interface.ts';

export class FieldHistory {
    private readonly states: FieldHistoryStateInterface[] = [];
    private index = 0;

    get CanUndo(): boolean {
        return this.index > 0;
    }

    get CanRedo(): boolean {
        return this.index < this.states.length - 1;
    }

    push(entry: FieldHistoryEntryInterface): void {
        if (this.states.length === 0) {
            this.states.push(entry.previous);
        }

        this.states.splice(this.index + 1);
        this.states.push(entry.next);
        this.index = this.states.length - 1;
    }

    undo(): FieldHistoryStateInterface | null {
        if (!this.CanUndo) {
            return null;
        }

        this.index -= 1;

        return this.states[this.index] ?? null;
    }

    redo(): FieldHistoryStateInterface | null {
        if (!this.CanRedo) {
            return null;
        }

        this.index += 1;

        return this.states[this.index] ?? null;
    }
}
