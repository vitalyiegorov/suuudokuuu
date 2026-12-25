import { isEmptyArray } from '@rnw-community/shared';

import { AbstractFishTechnique } from '../../@generic/classes/abstract-fish-technique';
import { countMaskBits } from '../../@generic/utils/count-mask-bits.util';
import { createEliminationResults } from '../../@generic/utils/create-elimination-results.util';
import { getMaskPositions } from '../../@generic/utils/get-mask-positions.util';

import type { UnitValueIndex } from '../../@generic/classes/unit-value-index/unit-value-index';
import type { TechniqueResultInterface } from '../../@generic/interfaces/technique-result.interface';
import type { UnitValueEntryInterface } from '../../@generic/interfaces/unit-value-entry.interface';
import type { FishBaseType } from '../../@generic/types/fish-base.type';
import type { CellInterface } from '@suuudokuuu/generator';

export class BasicFishTechnique extends AbstractFishTechnique {
    protected override isCandidateUnit(entry: UnitValueEntryInterface): boolean {
        return entry.cells.length >= 2 && entry.cells.length <= this.size;
    }

    protected findInUnits(index: UnitValueIndex, base: FishBaseType, targetCell?: CellInterface): TechniqueResultInterface[] {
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
