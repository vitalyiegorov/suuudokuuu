import { Sudoku } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum, TechniqueManager } from '@suuudokuuu/techniques';

import { SE_RATING_CEILING } from '../constant/se-rating-ceiling.constant.ts';
import { seTechniqueOrder } from '../constant/se-technique-order.constant.ts';
import { seTechniqueRatings } from '../constant/se-technique-ratings.constant.ts';

import { getStepRating } from './get-step-rating.util.ts';

import type { PuzzleRatingInterface } from '../interface/puzzle-rating.interface.ts';
import type { TechniqueResultInterface } from '@suuudokuuu/techniques';

const takeHardestRating = (hardest: PuzzleRatingInterface, step: TechniqueResultInterface): PuzzleRatingInterface => {
    const stepRating = getStepRating(step);

    if (stepRating <= hardest.rating) {
        return hardest;
    }

    return { rating: stepRating, hardestTechnique: step.technique, isCeiling: false };
};

export const ratePuzzle = (puzzleString: string): PuzzleRatingInterface => {
    const solveResult = new TechniqueManager(Sudoku.fromString(puzzleString)).solveWithBareSingles(seTechniqueOrder);

    if (solveResult.outcome !== 'solved') {
        return {
            rating: SE_RATING_CEILING,
            hardestTechnique: SolutionTechniqueEnum.Guess,
            isCeiling: true
        };
    }

    const trivialRating: PuzzleRatingInterface = {
        rating: seTechniqueRatings[SolutionTechniqueEnum.FullHouse],
        hardestTechnique: SolutionTechniqueEnum.FullHouse,
        isCeiling: false
    };

    return solveResult.steps.reduce(takeHardestRating, trivialRating);
};
