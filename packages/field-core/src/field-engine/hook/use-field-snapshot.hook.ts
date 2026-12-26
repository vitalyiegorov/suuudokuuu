import { useSyncExternalStore } from 'react';

import type { FieldEngine } from '../class/field-engine.class.ts';
import type { FieldSnapshotInterface } from '../interface/field-snapshot.interface.ts';

export const useFieldSnapshot = (engine: FieldEngine): FieldSnapshotInterface =>
    useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);
