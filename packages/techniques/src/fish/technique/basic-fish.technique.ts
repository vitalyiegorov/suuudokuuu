import { isEmptyArray } from '@rnw-community/shared';

import { countMaskBits } from '../../@generic/util/count-mask-bits.util.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { getMaskPositions } from '../../@generic/util/get-mask-positions.util.ts';
import { AbstractFishTechnique } from '../class/abstract-fish-technique.class.ts';

import type { UnitValueIndex } from '../../@generic/class/unit-value-index.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { UnitValueEntryInterface } from '../../@generic/interface/unit-value-entry.interface.ts';
import type { FishBaseInterface } from '../interface/fish-base.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export class BasicFishTechnique extends AbstractFishTechnique {
    protected override isCandidateUnit(entry: UnitValueEntryInterface): boolean {
        return entry.cells.length >= 2 && entry.cells.length <= this.size;
    }

    protected findInUnits(index: UnitValueIndex, base: FishBaseInterface, targetCell?: CellInterface): TechniqueResultInterface[] {
        const coverMask = this.getCoverMask(index, base);

        if (countMaskBits(coverMask) !== this.size) {
            return [];
        }

        const eliminations = this.getCoverEliminations({
            index,
            coverIndexes: getMaskPositions(coverMask),
            coverType: base.coverType,
            baseType: base.baseType,
            baseIndexes: this.getBaseIndexes(index, base),
            value: base.value,
            targetCell
        });

        if (isEmptyArray(eliminations)) {
            return [];
        }

        return createEliminationResults(this.technique, eliminations, this.getBaseCells(index, base));
    }
}
