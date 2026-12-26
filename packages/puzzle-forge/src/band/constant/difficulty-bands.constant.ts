import { DifficultyEnum } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { PuzzleCorpusEnum } from '../enum/puzzle-corpus.enum.ts';

import type { DifficultyBandInterface } from '../interface/difficulty-band.interface.ts';

export const DIFFICULTY_BANDS: Record<DifficultyEnum, DifficultyBandInterface> = {
    [DifficultyEnum.Newbie]: {
        blankCells: 44,
        corpus: null,
        simplerLadderMaxTechnique: null,
        bandLadderMaxTechnique: SolutionTechniqueEnum.NakedSingle
    },
    [DifficultyEnum.Easy]: {
        blankCells: 50,
        corpus: null,
        simplerLadderMaxTechnique: SolutionTechniqueEnum.NakedSingle,
        bandLadderMaxTechnique: SolutionTechniqueEnum.HiddenSingle
    },
    [DifficultyEnum.Medium]: {
        blankCells: 54,
        corpus: null,
        simplerLadderMaxTechnique: SolutionTechniqueEnum.HiddenSingle,
        bandLadderMaxTechnique: SolutionTechniqueEnum.HiddenQuad
    },
    [DifficultyEnum.Hard]: {
        blankCells: 55,
        corpus: null,
        simplerLadderMaxTechnique: SolutionTechniqueEnum.HiddenQuad,
        bandLadderMaxTechnique: SolutionTechniqueEnum.WWing
    },
    [DifficultyEnum.Nightmare]: {
        blankCells: 56,
        corpus: null,
        simplerLadderMaxTechnique: SolutionTechniqueEnum.WWing,
        bandLadderMaxTechnique: SolutionTechniqueEnum.AIC
    },
    [DifficultyEnum.Hell]: {
        blankCells: 64,
        corpus: PuzzleCorpusEnum.HELL,
        simplerLadderMaxTechnique: SolutionTechniqueEnum.AIC,
        bandLadderMaxTechnique: null
    },
    [DifficultyEnum.Infinity]: {
        blankCells: 81,
        corpus: PuzzleCorpusEnum.INFINITY,
        simplerLadderMaxTechnique: SolutionTechniqueEnum.HiddenSingle,
        bandLadderMaxTechnique: null
    }
};
