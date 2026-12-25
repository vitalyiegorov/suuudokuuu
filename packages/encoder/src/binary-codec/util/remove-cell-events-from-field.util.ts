import { GRID_EMPTY_CELL } from '../../@generic/constant/grid-empty-cell.constant';

import { writeCellCharsToField } from './write-cell-chars-to-field.util';

import type { TimelineEventInterface } from '../../@generic/interface/timeline-event.interface';

export const removeCellEventsFromField = (field: string, events: TimelineEventInterface[]): string =>
    writeCellCharsToField(field, events, () => GRID_EMPTY_CELL);
