import { TechniqueManager, createTechniqueStrategies } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import type { DifficultyBandInterface } from '../interface/difficulty-band.interface.ts';
import type { PuzzleBandMatchInterface } from '../interface/puzzle-band-match.interface.ts';
import type { Sudoku } from '@suuudokuuu/generator';

export const createPuzzleBandMatcher = (band: DifficultyBandInterface): ((sudoku: Sudoku) => PuzzleBandMatchInterface) => {
    const ladderMaxTechnique = band.bandLadderMaxTechnique ?? band.simplerLadderMaxTechnique;
    const strategies = createTechniqueStrategies().filter(
        strategy => !isDefined(ladderMaxTechnique) || strategy.technique <= ladderMaxTechnique
    );

    return sudoku => {
        if (!isDefined(ladderMaxTechnique)) {
            return { isAboveSimplerLadder: true, isWithinBand: true };
        }

        const { outcome, steps } = new TechniqueManager(sudoku, strategies).solveWithBareSingles();
        const { simplerLadderMaxTechnique } = band;
        const isAboveSimplerLadder =
            !isDefined(simplerLadderMaxTechnique) || outcome !== 'solved' || steps.some(step => step.technique > simplerLadderMaxTechnique);

        return {
            isAboveSimplerLadder,
            isWithinBand: isAboveSimplerLadder && (!isDefined(band.bandLadderMaxTechnique) || outcome === 'solved')
        };
    };
};
