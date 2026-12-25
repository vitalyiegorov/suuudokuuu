import { isEmptyArray } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enums/solution-technique.enum';
import { createEliminationResults } from '../../@generic/utils/create-elimination-results.util';

import { AlmostLockedSetScan } from './almost-locked-set-scan/almost-locked-set-scan';

import type { CandidateContext } from '../../@generic/classes/candidate-context/candidate-context';
import type { TechniqueResultInterface } from '../../@generic/interfaces/technique-result.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interfaces/technique-strategy.interface';
import type { AlmostLockedSetInterface } from '../interfaces/almost-locked-set.interface';

export class ALSXZTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.ALSXZ;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const scan = new AlmostLockedSetScan(context);
        const results: TechniqueResultInterface[] = [];

        scan.almostLockedSets.forEach((first, firstPosition) => {
            for (const restrictedGroup of first.valueGroups) {
                for (const setPosition of scan.getLinkedSetPositions(restrictedGroup)) {
                    if (setPosition > firstPosition) {
                        results.push(...this.createResults(context, first, scan.almostLockedSets[setPosition], restrictedGroup.value));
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
                      .map(cellIndex => ({ cell: cells[cellIndex], value }));
        });

        if (isEmptyArray(eliminations) || first.cellIndexes.some(cellIndex => second.cellIndexes.includes(cellIndex))) {
            return [];
        }

        const patternCells = [...first.cellIndexes, ...second.cellIndexes].map(cellIndex => cells[cellIndex]);
        const patternValues = [restrictedValue, ...eliminations.map(elimination => elimination.value)];

        return createEliminationResults(this.technique, eliminations, patternCells).map(result => ({
            ...result,
            patternCandidates: patternCells.flatMap(cell =>
                context
                    .getCandidates(cell)
                    .filter(value => patternValues.includes(value))
                    .map(value => ({ cell, value }))
            )
        }));
    }
}
