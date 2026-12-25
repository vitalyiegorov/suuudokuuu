import { AbstractSizedTechnique } from '../../@generic/classes/abstract-sized-technique';
import { getContextUnitValueIndex } from '../../@generic/utils/context-scan-state.util';
import { countMaskBits } from '../../@generic/utils/count-mask-bits.util';
import { createEliminationResults } from '../../@generic/utils/create-elimination-results.util';
import { forEachCombination } from '../../@generic/utils/get-combinations.util';
import { getMaskValues } from '../../@generic/utils/get-mask-values.util';
import { isSameCell } from '../../@generic/utils/is-same-cell.util';

import type { CandidateContext } from '../../@generic/classes/candidate-context/candidate-context';
import type { CandidateEliminationInterface } from '../../@generic/interfaces/candidate-elimination.interface';
import type { TechniqueResultInterface } from '../../@generic/interfaces/technique-result.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export class NakedSubsetTechnique extends AbstractSizedTechnique {
    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const { candidateMasks, units } = getContextUnitValueIndex(context);
        const cells = context.getCells();

        for (let unitPosition = 0; unitPosition < units.length; unitPosition += 1) {
            const unitCells = units[unitPosition].cells;
            const candidateCellIndexes = context.geometry.unitDescriptors[unitPosition].cellIndexes.filter(cellIndex => {
                const candidateCount = countMaskBits(candidateMasks[cellIndex]);

                return candidateCount > 1 && candidateCount <= this.size;
            });

            forEachCombination(candidateCellIndexes, this.size, subsetCellIndexes => {
                const valueMask = this.getSubsetValueMask(candidateMasks, subsetCellIndexes);

                if (countMaskBits(valueMask) === this.size) {
                    const subsetCells = subsetCellIndexes.map(cellIndex => cells[cellIndex]);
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
            // oxlint-disable-next-line no-bitwise -- unites the candidates of the subset cells
            valueMask |= candidateMasks[cellIndex];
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
