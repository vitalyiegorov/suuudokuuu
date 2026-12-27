import { writeCellCharsToField } from "./write-cell-chars-to-field.util.ts";

import type { TimelineEventInterface } from "../../@generic/interface/timeline-event.interface.ts";

export const applyCellEventsToField = (field: string, events: TimelineEventInterface[]): string =>
  writeCellCharsToField(field, events, (event) => String(event.value));
