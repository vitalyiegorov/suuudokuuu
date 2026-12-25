import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enums/solution-technique.enum';
import { canSee } from '../../@generic/utils/can-see.util';
import { getContextUnitValueIndex } from '../../@generic/utils/context-scan-state.util';
import { createPlacementResult } from '../../@generic/utils/create-placement-result.util';
import { hasSingleBit } from '../../@generic/utils/has-single-bit.util';
import { isSameCell } from '../../@generic/utils/is-same-cell.util';

import type { CandidateContext } from '../../@generic/classes/candidate-context/candidate-context';
import type { TechniqueResultInterface } from '../../@generic/interfaces/technique-result.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interfaces/technique-strategy.interface';
import type { CellInterface } from '@suuudokuuu/generator';

const countSeenCells = (cell: CellInterface, cells: readonly CellInterface[]): number =>
    cells.filter(otherCell => canSee(cell, otherCell)).length;

const findBlockingCells = (filledCells: readonly CellInterface[], blockedCells: readonly CellInterface[]): CellInterface[] => {
    const [blockingCell] = [...filledCells].sort(
        (firstCell, secondCell) => countSeenCells(secondCell, blockedCells) - countSeenCells(firstCell, blockedCells)
    );

    if (!isDefined(blockingCell) || countSeenCells(blockingCell, blockedCells) === 0) {
        return [];
    }

    return [
        blockingCell,
        ...findBlockingCells(
            filledCells,
            blockedCells.filter(cell => !canSee(blockingCell, cell))
        )
    ];
};

export class HiddenSingleTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.HiddenSingle;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];

        const index = getContextUnitValueIndex(context);

        for (let unitPosition = 0; unitPosition < index.units.length; unitPosition += 1) {
            for (const value of context.getValues()) {
                if (hasSingleBit(index.getPositionMask(unitPosition, value))) {
                    const [targetCell] = index.getUnitValueEntry(unitPosition, value).cells;

                    if (context.getCandidates(targetCell).length > 1) {
                        results.push(this.createResult(context, index.units[unitPosition].cells, targetCell, value));
                    }
                }
            }
        }

        return results;
    }

    private createResult(
        context: CandidateContext,
        unitCells: readonly CellInterface[],
        targetCell: CellInterface,
        value: number
    ): TechniqueResultInterface {
        return {
            ...createPlacementResult(this.technique, targetCell, value, unitCells),
            get blockingCells() {
                return findBlockingCells(
                    context.getCells().filter(cell => cell.value === value),
                    unitCells.filter(cell => context.isBlankCell(cell) && !isSameCell(cell, targetCell))
                );
            }
        };
    }
}
