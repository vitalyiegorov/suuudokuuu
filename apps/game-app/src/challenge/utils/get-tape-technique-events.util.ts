import { TimelineEventKindEnum } from '@suuudokuuu/encoder';

import { isDefined } from '@rnw-community/shared';

import { getTechniqueTier } from './get-technique-tier.util.ts';

import type { ChallengeTechniqueEventInterface } from '../interfaces/challenge-technique-event.interface.ts';
import type { TimelineEventType } from '@suuudokuuu/progress';

export const getTapeTechniqueEvents = (events: readonly TimelineEventType[]): ChallengeTechniqueEventInterface[] => {
    const techniqueEvents: ChallengeTechniqueEventInterface[] = [];
    let cumulativeTime = 0;

    for (const event of events) {
        cumulativeTime += event.ts;

        if (event.kind === TimelineEventKindEnum.Cell && isDefined(event.technique) && event.hinted !== true) {
            techniqueEvents.push({
                cumulativeTime,
                technique: event.technique,
                tier: getTechniqueTier(event.technique)
            });
        }
    }

    return techniqueEvents;
};
