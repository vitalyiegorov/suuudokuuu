import { TimelineEventKindEnum } from '../../@generic/enum/timeline-event-kind.enum';

import type { TimelineEventInterface } from '../../@generic/interface/timeline-event.interface';

export const countCellEvents = (events: TimelineEventInterface[]): number =>
    events.filter(event => event.kind === TimelineEventKindEnum.Cell).length;
