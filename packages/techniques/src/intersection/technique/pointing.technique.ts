import { isDefined } from '@rnw-community/shared';

import { AbstractSizedTechnique } from '../../@generic/class/abstract-sized-technique.class.ts';
import { countMaskBits } from '../../@generic/util/count-mask-bits.util.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util.ts';
import { getUniqueValues } from '../../@generic/util/get-unique-values.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { LineType } from '../../@generic/type/line.type.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export class PointingTechnique extends AbstractSizedTechnique {
    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const index = getContextUnitValueIndex(context);

        for (const unitPosition of context.geometry.unitPositionsByType.group) {
            for (const value of context.getValues()) {
                if (countMaskBits(index.getPositionMask(unitPosition, value)) === this.size) {
                    const { cells } = index.getUnitValueEntry(unitPosition, value);
                    const rowCells = this.getLineOutsideGroup(context, cells, 'row');
                    const columnCells = this.getLineOutsideGroup(context, cells, 'column');

                    results.push(
                        ...createEliminationResults(this.technique, this.getLineEliminations(context, rowCells, value), cells),
                        ...createEliminationResults(this.technique, this.getLineEliminations(context, columnCells, value), cells)
                    );
                }
            }
        }

        return results;
    }

    private getLineOutsideGroup(context: CandidateContext, cells: readonly CellInterface[], lineType: LineType): readonly CellInterface[] {
        const indexes = getUniqueValues(cells.map(cell => (lineType === 'row' ? cell.y : cell.x)));
        const [index] = indexes;
        const [firstCell] = cells;

        if (indexes.length !== 1 || !isDefined(index) || !isDefined(firstCell)) {
            return [];
        }

        const lineCells = lineType === 'row' ? context.getRowCells(index) : context.getColumnCells(index);

        return lineCells.filter(cell => cell.group !== firstCell.group);
    }

    private getLineEliminations(
        context: CandidateContext,
        cells: readonly CellInterface[],
        value: number
    ): CandidateEliminationInterface[] {
        const eliminations: CandidateEliminationInterface[] = [];

        for (const cell of cells) {
            if (context.getCandidates(cell).includes(value)) {
                eliminations.push({ cell, value });
            }
        }

        return eliminations;
    }
}
