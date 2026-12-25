import { SolutionTechniqueEnum } from '../../@generic/enums/solution-technique.enum';
import { getContextUnitValueIndex } from '../../@generic/utils/context-scan-state.util';
import { countMaskBits } from '../../@generic/utils/count-mask-bits.util';
import { createEliminationResults } from '../../@generic/utils/create-elimination-results.util';
import { isSameCell } from '../../@generic/utils/is-same-cell.util';

import type { CandidateContext } from '../../@generic/classes/candidate-context/candidate-context';
import type { TechniqueResultInterface } from '../../@generic/interfaces/technique-result.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interfaces/technique-strategy.interface';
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
                    const [{ group }] = cells;

                    if (cells.every(cell => cell.group === group)) {
                        const eliminations = context
                            .getGroupCells({ group })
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
