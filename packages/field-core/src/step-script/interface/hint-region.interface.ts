import type { HintRegionKindEnum } from '../enum/hint-region-kind.enum.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export interface HintRegionInterface {
    readonly kind: HintRegionKindEnum;
    readonly number: number;
    readonly cell?: CellInterface;
}
