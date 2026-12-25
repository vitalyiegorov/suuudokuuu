import { useSyncExternalStore } from 'react';

import type { FieldEngine } from '../class/field-engine.class';
import type { FieldSnapshotInterface } from '../interface/field-snapshot.interface';

export const useFieldSnapshot = (engine: FieldEngine): FieldSnapshotInterface =>
    useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);
