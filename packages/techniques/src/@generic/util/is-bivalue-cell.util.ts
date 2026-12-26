import type { CandidateContext } from '../class/candidate-context.class';
import type { CellInterface } from '@suuudokuuu/generator';

export const isBivalueCell = (context: CandidateContext, cell: CellInterface): boolean => context.getCandidates(cell).length === 2;
