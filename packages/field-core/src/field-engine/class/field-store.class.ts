import { isDefined } from '@rnw-community/shared';

import { TypedEventEmitter } from './typed-event-emitter.class.ts';

import type { FieldEventMapInterface } from '../interface/field-event-map.interface.ts';
import type { FieldSnapshotInterface } from '../interface/field-snapshot.interface.ts';
import type { UnsubscribeType } from '../type/unsubscribe.type.ts';

export abstract class FieldStore {
    protected readonly events = new TypedEventEmitter<FieldEventMapInterface>();

    private readonly listeners = new Set<() => void>();

    private snapshot: FieldSnapshotInterface | null = null;

    readonly subscribe = (listener: () => void): UnsubscribeType => {
        this.listeners.add(listener);

        return () => void this.listeners.delete(listener);
    };

    readonly getSnapshot = (): FieldSnapshotInterface => (isDefined(this.snapshot) ? this.snapshot : this.refreshSnapshot());

    on<TEventKey extends keyof FieldEventMapInterface>(
        event: TEventKey,
        handler: (payload: FieldEventMapInterface[TEventKey]) => void
    ): UnsubscribeType {
        return this.events.on(event, handler);
    }

    protected publish(): void {
        this.refreshSnapshot();

        for (const listener of Array.from(this.listeners)) {
            listener();
        }
    }

    private refreshSnapshot(): FieldSnapshotInterface {
        this.snapshot = this.createSnapshot(this.snapshot?.cellStates ?? []);

        return this.snapshot;
    }

    protected abstract createSnapshot(previousStates: FieldSnapshotInterface['cellStates']): FieldSnapshotInterface;
}
