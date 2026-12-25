import { TimelineEventKindEnum } from '../../@generic/enum/timeline-event-kind.enum';

import type { TimelineEventInterface } from '../../@generic/interface/timeline-event.interface';

export const hasNonCellEvents = (events: TimelineEventInterface[]): boolean =>
    events.some(event => event.kind !== TimelineEventKindEnum.Cell);
