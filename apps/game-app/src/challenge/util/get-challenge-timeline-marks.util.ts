import { isDefined, isPositiveNumber } from '@rnw-community/shared';

import { techniqueComplexityConstant } from '../constant/technique-complexity.constant.ts';
import { ChallengeTechniqueTierEnum } from '../enum/challenge-technique-tier.enum.ts';

import { getChallengeTimelineSlot } from './get-challenge-timeline-slot.util.ts';

import type { ChallengeTapeMarkInterface } from '../interface/challenge-tape-mark.interface.ts';
import type { ChallengeTechniqueEventInterface } from '../interface/challenge-technique-event.interface.ts';

export const getChallengeTimelineMarks = (
    events: ChallengeTechniqueEventInterface[],
    tickCount: number,
    totalTime: number
): ChallengeTapeMarkInterface[] => {
    const marks: ChallengeTapeMarkInterface[] = Array.from({ length: tickCount }, () => ({ complexity: 0, isAway: false, tier: null }));

    if (!isPositiveNumber(totalTime)) {
        return marks;
    }

    for (const event of events) {
        const isSharp = event.tier === ChallengeTechniqueTierEnum.Clever || event.tier === ChallengeTechniqueTierEnum.Advanced;
        const slot = getChallengeTimelineSlot(event.cumulativeTime, totalTime, tickCount);
        const complexity = isSharp ? techniqueComplexityConstant[event.technique] : 0;
        const existingMark = marks[slot];

        if (isDefined(existingMark) && (existingMark.tier === null || complexity > existingMark.complexity)) {
            marks[slot] = { complexity, isAway: false, tier: event.tier };
        }
    }

    return marks;
};
