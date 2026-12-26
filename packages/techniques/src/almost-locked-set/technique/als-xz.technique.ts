import { isDefined, isEmptyArray } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util';
import { AlmostLockedSetScan } from '../class/almost-locked-set-scan.class';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface';
import type { AlmostLockedSetInterface } from '../interface/almost-locked-set.interface';

export class AlsXzTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.ALSXZ;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const scan = new AlmostLockedSetScan(context);
        const results: TechniqueResultInterface[] = [];

        scan.almostLockedSets.forEach((first, firstPosition) => {
            for (const restrictedGroup of first.valueGroups) {
                for (const setPosition of scan.getLinkedSetPositions(restrictedGroup)) {
                    if (setPosition > firstPosition) {
                        const second = scan.almostLockedSets[setPosition];

                        if (isDefined(second)) {
                            results.push(...this.createResults(context, first, second, restrictedGroup.value));
                        }
                    }
                }
            }
        });

        return results;
    }

    private createResults(
        context: CandidateContext,
        first: AlmostLockedSetInterface,
        second: AlmostLockedSetInterface,
        restrictedValue: number
    ): TechniqueResultInterface[] {
        const cells = context.getCells();
        const eliminations = first.valueGroups.flatMap(({ value, seerCellIndexes }) => {
            const secondSeerCellIndexes =
                value === restrictedValue ? [] : (second.valueGroups.find(group => group.value === value)?.seerCellIndexes ?? []);

            return isEmptyArray(secondSeerCellIndexes)
                ? []
                : seerCellIndexes
                      .filter(cellIndex => secondSeerCellIndexes.includes(cellIndex))
                      .map(cellIndex => ({ cell: getIndexedCell(cells, cellIndex), value }));
        });

        if (isEmptyArray(eliminations) || first.cellIndexes.some(cellIndex => second.cellIndexes.includes(cellIndex))) {
            return [];
        }

        const patternCells = [...first.cellIndexes, ...second.cellIndexes].map(cellIndex => getIndexedCell(cells, cellIndex));
        const patternValues = new Set([restrictedValue, ...eliminations.map(elimination => elimination.value)]);

        return createEliminationResults(this.technique, eliminations, patternCells).map(result => ({
            ...result,
            patternCandidates: patternCells.flatMap(cell =>
                context
                    .getCandidates(cell)
                    .filter(value => patternValues.has(value))
                    .map(value => ({ cell, value }))
            )
        }));
    }
}
