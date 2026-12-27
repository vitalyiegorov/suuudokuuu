import { isBivalueCell } from './is-bivalue-cell.util.ts';

import type { CandidateContext } from '../class/candidate-context.class.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export const getBivalueCells = (context: CandidateContext): CellInterface[] =>
    context.getBlankCells().filter(cell => isBivalueCell(context, cell));
