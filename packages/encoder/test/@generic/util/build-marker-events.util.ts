import { TimelineEventKindEnum } from '../../../src/@generic/enum/timeline-event-kind.enum.ts';

import type { TimelineEventInterface } from '../../../src/@generic/interface/timeline-event.interface.ts';

export const buildMarkerEvents = (count: number): TimelineEventInterface[] =>
    Array.from({ length: count }, () => ({ kind: TimelineEventKindEnum.AutoCandidates, ts: 3 }));
