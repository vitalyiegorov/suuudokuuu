import type { ChainLinkEnum } from '../enum/chain-link.enum.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export interface ChainCandidateInterface {
    readonly cell: CellInterface;
    readonly value: number;
    readonly link?: ChainLinkEnum;
}
