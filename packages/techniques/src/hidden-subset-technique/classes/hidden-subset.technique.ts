import { AbstractSizedTechnique } from '../../@generic/classes/abstract-sized-technique';
import { getContextUnitValueIndex } from '../../@generic/utils/context-scan-state.util';
import { countMaskBits } from '../../@generic/utils/count-mask-bits.util';
import { createEliminationResults } from '../../@generic/utils/create-elimination-results.util';
import { forEachCombination } from '../../@generic/utils/get-combinations.util';
import { getMaskPositions } from '../../@generic/utils/get-mask-positions.util';

import type { CandidateContext } from '../../@generic/classes/candidate-context/candidate-context';
import type { UnitValueIndex } from '../../@generic/classes/unit-value-index/unit-value-index';
import type { CandidateEliminationInterface } from '../../@generic/interfaces/candidate-elimination.interface';
import type { TechniqueResultInterface } from '../../@generic/interfaces/technique-result.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export class HiddenSubsetTechnique extends AbstractSizedTechnique {
    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const index = getContextUnitValueIndex(context);

        for (let unitPosition = 0; unitPosition < index.units.length; unitPosition += 1) {
            const unitCells = index.units[unitPosition].cells;
            const subsetValues = context.getValues().filter(value => {
                const positionCount = countMaskBits(index.getPositionMask(unitPosition, value));

                return positionCount > 0 && positionCount <= this.size;
            });

            forEachCombination(subsetValues, this.size, values => {
                const positionMask = this.getSubsetPositionMask(index, unitPosition, values);

                if (countMaskBits(positionMask) === this.size) {
                    const cells = getMaskPositions(positionMask).map(position => unitCells[position]);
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
            // oxlint-disable-next-line no-bitwise -- unites the positions the subset values can take in the unit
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
