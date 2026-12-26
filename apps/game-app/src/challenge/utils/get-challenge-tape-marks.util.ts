import { TimelineEventKindEnum } from '@suuudokuuu/encoder';

import { isDefined } from '@rnw-community/shared';

import { techniqueComplexityConstant } from '../constants/technique-complexity.constant.ts';
import { ChallengeTechniqueTierEnum } from '../enums/challenge-technique-tier.enum.ts';

import { getChallengeTimelineSlot } from './get-challenge-timeline-slot.util.ts';
import { getTechniqueTier } from './get-technique-tier.util.ts';

import type { TimelineEventType } from '@suuudokuuu/progress';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

export interface ChallengeTapeMarkInterface {
    readonly complexity: number;
    readonly isAway: boolean;
    readonly tier: ChallengeTechniqueTierEnum | null;
}

const buildEmptyMarks = (tickCount: number): ChallengeTapeMarkInterface[] =>
    Array.from({ length: tickCount }, () => ({ complexity: 0, isAway: false, tier: null }));

const getPlacementComplexity = (technique: SolutionTechniqueEnum | undefined): number =>
    isDefined(technique) ? techniqueComplexityConstant[technique] : 0;

const markPlacement = (marks: ChallengeTapeMarkInterface[], slot: number, technique: SolutionTechniqueEnum | undefined): void => {
    const tier = isDefined(technique) ? getTechniqueTier(technique) : ChallengeTechniqueTierEnum.Basic;
    const complexity = getPlacementComplexity(technique);
    const existingMark = marks[slot];

    if (isDefined(existingMark) && (existingMark.tier === null || complexity > existingMark.complexity)) {
        marks[slot] = { ...existingMark, complexity, tier };
    }
};

const markAwayRange = (marks: ChallengeTapeMarkInterface[], startSlot: number, endSlot: number): void => {
    for (let slot = startSlot; slot <= endSlot; slot += 1) {
        const mark = marks[slot];

        if (isDefined(mark)) {
            marks[slot] = { ...mark, isAway: true };
        }
    }
};

export const getChallengeTapeMarks = (
    events: readonly TimelineEventType[],
    elapsedTime: number,
    tickCount: number
): ChallengeTapeMarkInterface[] => {
    const marks = buildEmptyMarks(tickCount);

    if (elapsedTime <= 0) {
        return marks;
    }

    let cumulativeTime = 0;
    let awayStartSlot: number | null = null;

    for (const event of events) {
        cumulativeTime += event.ts;
        const slot = getChallengeTimelineSlot(cumulativeTime, elapsedTime, tickCount);

        if (event.kind === TimelineEventKindEnum.Cell) {
            markPlacement(marks, slot, event.technique);
        } else if (event.kind === TimelineEventKindEnum.Away) {
            awayStartSlot = slot;
        } else if (event.kind === TimelineEventKindEnum.Return && awayStartSlot !== null) {
            markAwayRange(marks, awayStartSlot, slot);
            awayStartSlot = null;
        }
    }

    if (awayStartSlot !== null) {
        markAwayRange(marks, awayStartSlot, tickCount - 1);
    }

    return marks;
};
