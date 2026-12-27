import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { canSee } from '../../@generic/util/can-see.util.ts';
import { createPlacementResult } from '../../@generic/util/create-placement-result.util.ts';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util.ts';
import { hasSingleBit } from '../../@generic/util/has-single-bit.util.ts';
import { isSameCell } from '../../@generic/util/is-same-cell.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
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

                    if (isDefined(targetCell) && context.getCandidates(targetCell).length > 1) {
                        const placement = createPlacementResult(this.technique, targetCell, value);

                        results.push(this.createResult(context, index.units[unitPosition]?.cells ?? [], placement));
                    }
                }
            }
        }

        return results;
    }

    private createResult(
        context: CandidateContext,
        unitCells: readonly CellInterface[],
        placement: TechniqueResultInterface
    ): TechniqueResultInterface {
        const { cell: targetCell, value } = placement;

        return {
            ...placement,
            reasonCells: [...unitCells],
            get blockingCells() {
                return findBlockingCells(
                    context.getCells().filter(cell => cell.value === value),
                    unitCells.filter(cell => context.isBlankCell(cell) && !isSameCell(cell, targetCell))
                );
            }
        };
    }
}
