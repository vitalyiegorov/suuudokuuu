import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { countMaskBits } from '../../@generic/util/count-mask-bits.util.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util.ts';
import { isSameCell } from '../../@generic/util/is-same-cell.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export class BoxLineReductionTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.BoxLineReduction;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const index = getContextUnitValueIndex(context);

        for (const unitPosition of context.geometry.unitPositionsByType.line) {
            for (const value of context.getValues()) {
                const cellCount = countMaskBits(index.getPositionMask(unitPosition, value));

                if (cellCount > 1 && cellCount <= context.geometry.maxGroupSpan) {
                    const { cells } = index.getUnitValueEntry(unitPosition, value);
                    const [firstCell] = cells;

                    if (isDefined(firstCell) && cells.every(cell => cell.group === firstCell.group)) {
                        const eliminations = context
                            .getGroupCells(firstCell)
                            .filter(cell => !this.hasCell(cells, cell) && context.getCandidates(cell).includes(value))
                            .map(cell => ({ cell, value }));

                        results.push(...createEliminationResults(this.technique, eliminations, cells));
                    }
                }
            }
        }

        return results;
    }

    private hasCell(cells: readonly CellInterface[], cell: CellInterface): boolean {
        return cells.some(currentCell => isSameCell(currentCell, cell));
    }
}
