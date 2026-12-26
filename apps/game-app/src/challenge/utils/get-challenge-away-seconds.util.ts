import type { ChallengeAwayRangeInterface } from '../interfaces/challenge-away-range.interface.ts';

export const getChallengeAwaySeconds = (ranges: ChallengeAwayRangeInterface[]): number =>
    ranges.reduce((total, range) => total + range.durationSeconds, 0);
