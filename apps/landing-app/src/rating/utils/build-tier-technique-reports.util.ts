import { DIFFICULTY_BANDS } from '@suuudokuuu/puzzle-forge';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { getDifficultyClueCount } from '../../difficulty/utils/get-difficulty-clue-count.util.ts';
import { countClues } from '../../puzzle/utils/count-clues.util.ts';
import { TECHNIQUE_LADDER } from '../constants/technique-ladder.constant.ts';

import { solvePuzzleLogically } from './solve-puzzle-logically.util.ts';

import type { RatedDifficultyType } from '../../difficulty/types/rated-difficulty.type.ts';
import type { LogicalSolveResultInterface } from '../interfaces/logical-solve-result.interface.ts';
import type { RatedSamplePuzzleInterface } from '../interfaces/rated-sample-puzzle.interface.ts';
import type { TierTechniqueReportInterface } from '../interfaces/tier-technique-report.interface.ts';

const SINGLES_CEILING = SolutionTechniqueEnum.HiddenSingle;

const isSinglesOnly = (result: LogicalSolveResultInterface): boolean =>
    !result.isBeyondTechniqueLadder && result.hardestTechnique <= SINGLES_CEILING;

const findTypicalHardestTechnique = (results: LogicalSolveResultInterface[]): SolutionTechniqueEnum => {
    const ranked = TECHNIQUE_LADDER.map(technique => ({
        technique,
        puzzleCount: results.filter(result => result.hardestTechnique === technique).length
    }));

    ranked.sort((first, second) => second.puzzleCount - first.puzzleCount);

    const [top] = ranked;

    return top?.technique ?? SolutionTechniqueEnum.Guess;
};

const buildTierTechniqueReport = (difficulty: RatedDifficultyType, sample: RatedSamplePuzzleInterface[]): TierTechniqueReportInterface => {
    const results = sample.map(entry => solvePuzzleLogically(entry.puzzle));
    const reached = TECHNIQUE_LADDER.filter(technique => results.some(result => result.hardestTechnique === technique));
    const ratings = sample.map(entry => entry.rating);
    const band = DIFFICULTY_BANDS[difficulty];

    return {
        difficulty,
        clueCount: getDifficultyClueCount(difficulty),
        highestClueCount: Math.max(...sample.map(entry => countClues(entry.puzzle))),
        simplerLadderMaxTechnique: band.simplerLadderMaxTechnique,
        bandLadderMaxTechnique: band.bandLadderMaxTechnique,
        lowestRating: Math.min(...ratings),
        highestRating: Math.max(...ratings),
        ceilingRatedPuzzleCount: sample.filter(entry => entry.isRatingCeiling).length,
        sampleSize: results.length,
        singlesOnlyPuzzleCount: results.filter(isSinglesOnly).length,
        beyondLadderPuzzleCount: results.filter(result => result.isBeyondTechniqueLadder).length,
        typicalHardestTechnique: findTypicalHardestTechnique(results),
        hardestTechniqueReached: reached.at(-1) ?? SolutionTechniqueEnum.Guess,
        techniqueUsages: TECHNIQUE_LADDER.map(technique => ({
            technique,
            puzzleCount: results.filter(result => result.requiredTechniques.includes(technique)).length
        })).filter(usage => usage.puzzleCount > 0)
    };
};

export const buildTierTechniqueReports = (
    samples: (readonly [RatedDifficultyType, RatedSamplePuzzleInterface[]])[]
): TierTechniqueReportInterface[] => samples.map(([difficulty, sample]) => buildTierTechniqueReport(difficulty, sample));
