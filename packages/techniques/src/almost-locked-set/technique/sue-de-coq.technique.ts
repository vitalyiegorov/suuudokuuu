import { isNotEmptyArray } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { countMaskBits } from '../../@generic/util/count-mask-bits.util.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getValueBit } from '../../@generic/util/get-value-bit.util.ts';
import { hasMaskValue } from '../../@generic/util/has-mask-value.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface.ts';
import type { CandidateUnitInterface } from '../../@generic/interface/candidate-unit.interface.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

interface CellSubsetInterface {
    readonly cells: readonly CellInterface[];
    readonly valueMask: number;
}

const minimumCoreSize = 2;
const minimumCoreExtraValues = 2;

const addValues = (valueMask: number, values: readonly number[]): number =>
    values.reduce((mask, value) => (hasMaskValue(mask, value) ? mask : mask + getValueBit(value)), valueMask);

const getValues = (valueMask: number, excludedMask = 0): number[] => {
    const values: number[] = [];

    for (let value = 1; getValueBit(value) <= valueMask; value += 1) {
        if (hasMaskValue(valueMask, value) && !hasMaskValue(excludedMask, value)) {
            values.push(value);
        }
    }

    return values;
};

const sharesValue = (firstMask: number, secondMask: number): boolean => (firstMask & secondMask) !== 0;
const countOtherValues = (valueMask: number, excludedMask: number): number => countMaskBits(valueMask & ~excludedMask);

const getCellSubsets = (context: CandidateContext, cells: readonly CellInterface[], minimumSize: number): CellSubsetInterface[] => {
    const subsets: CellSubsetInterface[] = [];
    const visit = (startPosition: number, subsetCells: readonly CellInterface[], valueMask: number): void => {
        for (let position = startPosition; position < cells.length; position += 1) {
            const cell = getIndexedCell(cells, position);
            const subset = { cells: [...subsetCells, cell], valueMask: addValues(valueMask, context.getCandidates(cell)) };

            if (subset.cells.length >= minimumSize) {
                subsets.push(subset);
            }

            visit(position + 1, subset.cells, subset.valueMask);
        }
    };

    visit(0, [], 0);

    subsets.sort((first, second) => first.cells.length - second.cells.length);

    return subsets;
};

const getRemainingEliminations = (
    context: CandidateContext,
    unitCells: readonly CellInterface[],
    values: readonly number[]
): CandidateEliminationInterface[] =>
    unitCells.flatMap(cell =>
        context
            .getCandidates(cell)
            .filter(value => values.includes(value))
            .map(value => ({ cell, value }))
    );

const getUniqueEliminations = (eliminations: readonly CandidateEliminationInterface[]): CandidateEliminationInterface[] =>
    eliminations.filter(
        (elimination, position) =>
            eliminations.findIndex(other => other.cell === elimination.cell && other.value === elimination.value) === position
    );

export class SueDeCoqTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.SueDeCoq;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const units = context
            .getUnits()
            .map(unit => ({ ...unit, cells: unit.cells.filter(cell => isNotEmptyArray(context.getCandidates(cell))) }));
        const results: TechniqueResultInterface[] = [];

        for (const box of units.filter(unit => unit.type === 'group')) {
            for (const line of units.filter(unit => unit.type !== 'group')) {
                results.push(...this.findIntersectionResults(context, box, line));
            }
        }

        return results;
    }

    private findIntersectionResults(
        context: CandidateContext,
        box: CandidateUnitInterface,
        line: CandidateUnitInterface
    ): TechniqueResultInterface[] {
        const cores = getCellSubsets(
            context,
            line.cells.filter(cell => box.cells.includes(cell)),
            minimumCoreSize
        ).filter(core => countMaskBits(core.valueMask) >= core.cells.length + minimumCoreExtraValues);

        if (cores.length === 0) {
            return [];
        }

        const lineArms = getCellSubsets(
            context,
            line.cells.filter(cell => !box.cells.includes(cell)),
            1
        );
        const boxArms = getCellSubsets(
            context,
            box.cells.filter(cell => !line.cells.includes(cell)),
            1
        );

        return cores.flatMap(core => {
            const getSlack = (arm: CellSubsetInterface): number => arm.cells.length - countOtherValues(arm.valueMask, core.valueMask);
            const isConnectedArm = (arm: CellSubsetInterface): boolean => sharesValue(arm.valueMask, core.valueMask);
            const boxArmsBySlack = Map.groupBy(boxArms.filter(isConnectedArm), getSlack);
            const results: TechniqueResultInterface[] = [];

            for (const lineArm of lineArms.filter(isConnectedArm)) {
                const requiredBoxSlack = countMaskBits(core.valueMask) - core.cells.length - getSlack(lineArm);

                for (const boxArm of boxArmsBySlack.get(requiredBoxSlack) ?? []) {
                    if (!sharesValue(lineArm.valueMask, boxArm.valueMask)) {
                        const patternCells = [...core.cells, ...lineArm.cells, ...boxArm.cells];
                        const eliminations = getUniqueEliminations([
                            ...getRemainingEliminations(
                                context,
                                line.cells.filter(cell => !patternCells.includes(cell)),
                                [...getValues(lineArm.valueMask), ...getValues(core.valueMask, boxArm.valueMask)]
                            ),
                            ...getRemainingEliminations(
                                context,
                                box.cells.filter(cell => !patternCells.includes(cell)),
                                [...getValues(boxArm.valueMask), ...getValues(core.valueMask, lineArm.valueMask)]
                            )
                        ]);

                        results.push(...this.createResults(context, patternCells, eliminations));
                    }
                }
            }

            return results;
        });
    }

    private createResults(
        context: CandidateContext,
        patternCells: readonly CellInterface[],
        eliminations: CandidateEliminationInterface[]
    ): TechniqueResultInterface[] {
        return createEliminationResults(this.technique, eliminations, patternCells).map(result => ({
            ...result,
            patternCandidates: patternCells.flatMap(cell => context.getCandidates(cell).map(value => ({ cell, value })))
        }));
    }
}
