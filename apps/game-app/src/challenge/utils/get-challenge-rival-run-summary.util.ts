import { GameStateSerializer } from '@suuudokuuu/encoder';

import { withTimelineCellMetadata } from '../../game/utils/with-timeline-cell-metadata.util.ts';

import { getChallengeAwayRanges } from './get-challenge-away-ranges.util.ts';
import { getChallengeAwaySeconds } from './get-challenge-away-seconds.util.ts';
import { getRunTechniqueEvents } from './get-run-technique-events.util.ts';

import type { ChallengeRunSummaryInterface } from '../interfaces/challenge-run-summary.interface.ts';

const serializer = new GameStateSerializer();

const emptyChallengeRunSummary: ChallengeRunSummaryInterface = {
    awayRanges: [],
    awaySeconds: 0,
    exitCount: 0,
    pencilCount: null,
    screenshotCount: null,
    techniqueEvents: []
};

export const getChallengeRivalRunSummary = (challengeState: string, totalTime: number): ChallengeRunSummaryInterface => {
    try {
        const decoded = serializer.decodeState(challengeState);
        const awayRanges = getChallengeAwayRanges(decoded.timelineEvents, totalTime);

        return {
            awayRanges,
            awaySeconds: Math.round(getChallengeAwaySeconds(awayRanges)),
            exitCount: awayRanges.length,
            pencilCount: decoded.pencilCount,
            screenshotCount: decoded.screenshotCount,
            techniqueEvents: getRunTechniqueEvents(withTimelineCellMetadata(decoded), decoded.field)
        };
    } catch {
        return emptyChallengeRunSummary;
    }
};
