import { AbstractSizedTechnique } from '../../@generic/class/abstract-sized-technique.class.ts';
import { countMaskBits } from '../../@generic/util/count-mask-bits.util.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { forEachCombination } from '../../@generic/util/for-each-combination.util.ts';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getMaskValues } from '../../@generic/util/get-mask-values.util.ts';
import { isSameCell } from '../../@generic/util/is-same-cell.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';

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

                if (countMaskBits(valueMask) !== this.size) {
                    return;
                }

                const subsetCells = subsetCellIndexes.map(cellIndex => getIndexedCell(cells, cellIndex));
                const values = getMaskValues(valueMask, context.getValues().length);
                const eliminations: CandidateEliminationInterface[] = [];

                for (const cell of unitCells) {
                    if (!subsetCells.some(subsetCell => isSameCell(subsetCell, cell))) {
                        const candidates = context.getCandidates(cell);

                        for (const value of values) {
                            if (candidates.includes(value)) {
                                eliminations.push({ cell, value });
                            }
                        }
                    }
                }

                results.push(
                    ...createEliminationResults(this.technique, eliminations, subsetCells).map(result => ({
                        ...result,
                        patternCandidates: subsetCells.flatMap(cell => context.getCandidates(cell).map(value => ({ cell, value }))),
                        unitCells
                    }))
                );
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
}
