import { TimelineEventKindEnum } from '../enums/timeline-event-kind.enum';

import type { TimelineEventInterface } from '../interfaces/timeline-event.interface';

export const hasNonCellEvents = (events: TimelineEventInterface[]): boolean =>
    events.some(event => event.kind !== TimelineEventKindEnum.Cell);
