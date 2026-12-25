import { writeCellCharsToField } from './write-cell-chars-to-field.util';

import type { TimelineEventInterface } from '../interfaces/timeline-event.interface';

export const applyCellEventsToField = (field: string, events: TimelineEventInterface[]): string =>
    writeCellCharsToField(field, events, event => String(event.value));
