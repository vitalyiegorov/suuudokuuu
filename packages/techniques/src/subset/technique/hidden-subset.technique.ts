import { AbstractSizedTechnique } from '../../@generic/class/abstract-sized-technique.class.ts';
import { countMaskBits } from '../../@generic/util/count-mask-bits.util.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { forEachCombination } from '../../@generic/util/for-each-combination.util.ts';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getMaskPositions } from '../../@generic/util/get-mask-positions.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { UnitValueIndex } from '../../@generic/class/unit-value-index.class.ts';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export class HiddenSubsetTechnique extends AbstractSizedTechnique {
    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const index = getContextUnitValueIndex(context);

        for (let unitPosition = 0; unitPosition < index.units.length; unitPosition += 1) {
            const unitCells = index.units[unitPosition]?.cells ?? [];
            const subsetValues = context.getValues().filter(value => {
                const positionCount = countMaskBits(index.getPositionMask(unitPosition, value));

                return positionCount > 0 && positionCount <= this.size;
            });

            forEachCombination(subsetValues, this.size, values => {
                const positionMask = this.getSubsetPositionMask(index, unitPosition, values);

                if (countMaskBits(positionMask) === this.size) {
                    const cells = getMaskPositions(positionMask).map(position => getIndexedCell(unitCells, position));
                    const eliminations = this.getHiddenEliminations(context, cells, values);

                    results.push(
                        ...createEliminationResults(this.technique, eliminations, cells).map(result => ({
                            ...result,
                            patternCandidates: this.getPatternCandidates(context, cells, values),
                            unitCells
                        }))
                    );
                }
            });
        }

        return results;
    }

    private getSubsetPositionMask(index: UnitValueIndex, unitPosition: number, values: readonly number[]): number {
        let positionMask = 0;

        for (const value of values) {
            positionMask |= index.getPositionMask(unitPosition, value);
        }

        return positionMask;
    }

    private getPatternCandidates(
        context: CandidateContext,
        cells: CellInterface[],
        values: readonly number[]
    ): CandidateEliminationInterface[] {
        return cells.flatMap(cell =>
            context
                .getCandidates(cell)
                .filter(candidate => values.includes(candidate))
                .map(value => ({ cell, value }))
        );
    }

    private getHiddenEliminations(
        context: CandidateContext,
        cells: CellInterface[],
        values: readonly number[]
    ): CandidateEliminationInterface[] {
        const eliminations: CandidateEliminationInterface[] = [];

        for (const cell of cells) {
            for (const candidate of context.getCandidates(cell)) {
                if (!values.includes(candidate)) {
                    eliminations.push({ cell, value: candidate });
                }
            }
        }

        return eliminations;
    }
}
