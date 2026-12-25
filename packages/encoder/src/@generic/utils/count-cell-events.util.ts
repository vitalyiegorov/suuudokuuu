import { TimelineEventKindEnum } from '../enums/timeline-event-kind.enum';

import type { TimelineEventInterface } from '../interfaces/timeline-event.interface';

export const countCellEvents = (events: TimelineEventInterface[]): number =>
    events.filter(event => event.kind === TimelineEventKindEnum.Cell).length;
