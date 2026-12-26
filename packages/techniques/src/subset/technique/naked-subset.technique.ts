import { AbstractSizedTechnique } from '../../@generic/class/abstract-sized-technique.class';
import { countMaskBits } from '../../@generic/util/count-mask-bits.util';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util';
import { forEachCombination } from '../../@generic/util/for-each-combination.util';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util';
import { getMaskValues } from '../../@generic/util/get-mask-values.util';
import { isSameCell } from '../../@generic/util/is-same-cell.util';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export class NakedSubsetTechnique extends AbstractSizedTechnique {
    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const { candidateMasks, units } = getContextUnitValueIndex(context);
        const cells = context.getCells();

        for (let unitPosition = 0; unitPosition < units.length; unitPosition += 1) {
            const unitCells = units[unitPosition]?.cells ?? [];
            const unitCellIndexes = context.geometry.unitDescriptors[unitPosition]?.cellIndexes ?? [];
            const candidateCellIndexes = unitCellIndexes.filter(cellIndex => {
                const candidateCount = countMaskBits(candidateMasks[cellIndex] ?? 0);

                return candidateCount > 1 && candidateCount <= this.size;
            });

            forEachCombination(candidateCellIndexes, this.size, subsetCellIndexes => {
                const valueMask = this.getSubsetValueMask(candidateMasks, subsetCellIndexes);

                if (countMaskBits(valueMask) === this.size) {
                    const subsetCells = subsetCellIndexes.map(cellIndex => getIndexedCell(cells, cellIndex));
                    const eliminations = this.getNakedEliminations(
                        context,
                        unitCells,
                        subsetCells,
                        getMaskValues(valueMask, context.getValues().length)
                    );

                    results.push(
                        ...createEliminationResults(this.technique, eliminations, subsetCells).map(result => ({
                            ...result,
                            patternCandidates: subsetCells.flatMap(cell => context.getCandidates(cell).map(value => ({ cell, value }))),
                            unitCells
                        }))
                    );
                }
            });
        }

        return results;
    }

    private getSubsetValueMask(candidateMasks: Uint16Array, subsetCellIndexes: readonly number[]): number {
        let valueMask = 0;

        for (const cellIndex of subsetCellIndexes) {
            valueMask |= candidateMasks[cellIndex] ?? 0;
        }

        return valueMask;
    }

    private getNakedEliminations(
        context: CandidateContext,
        unitCells: readonly CellInterface[],
        subsetCells: readonly CellInterface[],
        values: number[]
    ): CandidateEliminationInterface[] {
        const eliminations: CandidateEliminationInterface[] = [];

        for (const cell of unitCells) {
            const isSubsetCell = subsetCells.some(subsetCell => isSameCell(subsetCell, cell));

            if (!isSubsetCell) {
                for (const value of values) {
                    if (context.getCandidates(cell).includes(value)) {
                        eliminations.push({ cell, value });
                    }
                }
            }
        }

        return eliminations;
    }
}
