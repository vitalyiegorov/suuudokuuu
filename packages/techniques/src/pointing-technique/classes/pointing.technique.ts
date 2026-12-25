import { isDefined } from '@rnw-community/shared';

import { AbstractSizedTechnique } from '../../@generic/classes/abstract-sized-technique';
import { getContextUnitValueIndex } from '../../@generic/utils/context-scan-state.util';
import { countMaskBits } from '../../@generic/utils/count-mask-bits.util';
import { createEliminationResults } from '../../@generic/utils/create-elimination-results.util';
import { getUniqueValues } from '../../@generic/utils/get-unique-values.util';

import type { CandidateContext } from '../../@generic/classes/candidate-context/candidate-context';
import type { CandidateEliminationInterface } from '../../@generic/interfaces/candidate-elimination.interface';
import type { TechniqueResultInterface } from '../../@generic/interfaces/technique-result.interface';
import type { LineType } from '../../@generic/types/line.type';
import type { CellInterface } from '@suuudokuuu/generator';

export class PointingTechnique extends AbstractSizedTechnique {
    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const index = getContextUnitValueIndex(context);

        for (const unitPosition of context.geometry.unitPositionsByType.group) {
            for (const value of context.getValues()) {
                if (countMaskBits(index.getPositionMask(unitPosition, value)) === this.size) {
                    const { cells } = index.getUnitValueEntry(unitPosition, value);
                    const rowEliminations = this.getLineEliminations(context, cells, value, 'row');
                    const columnEliminations = this.getLineEliminations(context, cells, value, 'column');

                    results.push(...createEliminationResults(this.technique, rowEliminations, cells));
                    results.push(...createEliminationResults(this.technique, columnEliminations, cells));
                }
            }
        }

        return results;
    }

    private getLineEliminations(
        context: CandidateContext,
        cells: readonly CellInterface[],
        value: number,
        lineType: LineType
    ): CandidateEliminationInterface[] {
        const indexes = getUniqueValues(cells.map(cell => (lineType === 'row' ? cell.y : cell.x)));
        const [index] = indexes;

        if (indexes.length !== 1 || !isDefined(index)) {
            return [];
        }

        const [firstCell] = cells;

        if (!isDefined(firstCell)) {
            return [];
        }

        const { group } = firstCell;
        const lineCells = lineType === 'row' ? context.getRowCells(index) : context.getColumnCells(index);

        return lineCells.filter(cell => cell.group !== group && context.getCandidates(cell).includes(value)).map(cell => ({ cell, value }));
    }
}
