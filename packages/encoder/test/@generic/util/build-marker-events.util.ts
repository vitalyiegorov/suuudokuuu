import { TimelineEventKindEnum } from '../../../src/@generic/enum/timeline-event-kind.enum';

import type { TimelineEventInterface } from '../../../src/@generic/interface/timeline-event.interface';

export const buildMarkerEvents = (count: number): TimelineEventInterface[] =>
    Array.from({ length: count }, () => ({ kind: TimelineEventKindEnum.AutoCandidates, ts: 3 }));
