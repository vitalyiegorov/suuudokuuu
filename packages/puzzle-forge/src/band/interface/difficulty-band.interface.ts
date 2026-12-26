import type { PuzzleCorpusEnum } from '../enum/puzzle-corpus.enum.ts';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

export interface DifficultyBandInterface {
    readonly blankCells: number;
    readonly corpus: PuzzleCorpusEnum | null;
    readonly simplerLadderMaxTechnique: SolutionTechniqueEnum | null;
    readonly bandLadderMaxTechnique: SolutionTechniqueEnum | null;
}
