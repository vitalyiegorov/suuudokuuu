import { isDefined } from '@rnw-community/shared';

import { AbstractSizedTechnique } from '../../@generic/class/abstract-sized-technique.class';
import { forEachCombination } from '../../@generic/util/for-each-combination.util';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util';
import { getSearchScope } from '../../@generic/util/get-search-scope.util';
import { isSameCell } from '../../@generic/util/is-same-cell.util';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { UnitValueIndex } from '../../@generic/class/unit-value-index.class';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface';
import type { SizedTechniqueDescriptorInterface } from '../../@generic/interface/sized-technique-descriptor.interface';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';
import type { UnitValueEntryInterface } from '../../@generic/interface/unit-value-entry.interface';
import type { LineType } from '../../@generic/type/line.type';
import type { FishBaseInterface } from '../interface/fish-base.interface';
import type { CellInterface } from '@suuudokuuu/generator';

const noLineIndex = -1;

interface FishBaseTypeScanType {
    readonly baseType: LineType;
    readonly values: readonly number[];
    readonly targetCell: CellInterface | undefined;
}

interface CoverEliminationScanType {
    readonly index: UnitValueIndex;
    readonly coverIndexes: readonly number[];
    readonly coverType: LineType;
    readonly baseType: LineType;
    readonly baseIndexes: readonly number[];
    readonly value: number;
    readonly isEligibleCell?: (cell: CellInterface) => boolean;
    readonly targetCell: CellInterface | undefined;
}

export abstract class AbstractFishTechnique<
    TDescriptor extends SizedTechniqueDescriptorInterface = SizedTechniqueDescriptorInterface
> extends AbstractSizedTechnique<TDescriptor> {
    find(context: CandidateContext, target?: TechniqueSearchTargetInterface): TechniqueResultInterface[] {
        const { eliminationValues, directTarget } = getSearchScope(context, target);
        const index = getContextUnitValueIndex(context);
        const targetCell = directTarget?.cell;

        return [
            ...this.findByBaseType(index, { baseType: 'row', values: eliminationValues, targetCell }),
            ...this.findByBaseType(index, { baseType: 'column', values: eliminationValues, targetCell })
        ];
    }

    protected getCellIndexByLineType(cell: CellInterface, lineType: LineType): number {
        return lineType === 'row' ? cell.y : cell.x;
    }

    protected getCoverMask(index: UnitValueIndex, base: FishBaseInterface): number {
        let coverMask = 0;

        for (const unitPosition of base.unitPositions) {
            coverMask |= index.getPositionMask(unitPosition, base.value);
        }

        return coverMask;
    }

    protected getBaseIndexes(index: UnitValueIndex, base: FishBaseInterface): number[] {
        return base.unitPositions.map(unitPosition => index.units[unitPosition]?.index ?? noLineIndex);
    }

    protected getBaseCells(index: UnitValueIndex, base: FishBaseInterface): CellInterface[] {
        const baseCells: CellInterface[] = [];

        for (const unitPosition of base.unitPositions) {
            baseCells.push(...index.getUnitValueEntry(unitPosition, base.value).cells);
        }

        return baseCells;
    }

    protected getCoverEliminations(scan: CoverEliminationScanType): CandidateEliminationInterface[] {
        const { index, coverIndexes, coverType, baseType, baseIndexes, value, isEligibleCell, targetCell } = scan;
        const eliminations: CandidateEliminationInterface[] = [];

        const coverUnitPositions = index.geometry.unitPositionsByType[coverType];

        for (const coverIndex of coverIndexes) {
            const coverUnitPosition = coverUnitPositions[coverIndex] ?? noLineIndex;

            for (const cell of index.getUnitValueEntry(coverUnitPosition, value).cells) {
                const baseIndex = this.getCellIndexByLineType(cell, baseType);
                const isEligible = (isEligibleCell?.(cell) ?? true) && (!isDefined(targetCell) || isSameCell(cell, targetCell));

                if (!baseIndexes.includes(baseIndex) && isEligible) {
                    eliminations.push({ cell, value });
                }
            }
        }

        return eliminations;
    }

    private findByBaseType(index: UnitValueIndex, scan: FishBaseTypeScanType): TechniqueResultInterface[] {
        const { baseType, values, targetCell } = scan;
        const results: TechniqueResultInterface[] = [];
        const baseUnitPositions = index.geometry.unitPositionsByType[baseType];
        const coverType: LineType = baseType === 'row' ? 'column' : 'row';
        const targetBaseIndex = isDefined(targetCell) ? this.getCellIndexByLineType(targetCell, baseType) : noLineIndex;

        for (const value of values) {
            const candidateUnitPositions = this.getCandidateUnitPositions(index, baseUnitPositions, value, targetBaseIndex);

            forEachCombination(candidateUnitPositions, this.size, unitPositions => {
                results.push(...this.findInUnits(index, { unitPositions, baseType, coverType, value }, targetCell));
            });
        }

        return results;
    }

    private getCandidateUnitPositions(
        index: UnitValueIndex,
        baseUnitPositions: readonly number[],
        value: number,
        targetBaseIndex: number
    ): number[] {
        const candidateUnitPositions: number[] = [];

        for (const unitPosition of baseUnitPositions) {
            const entry = index.getUnitValueEntry(unitPosition, value);

            if (index.units[unitPosition]?.index !== targetBaseIndex && this.isCandidateUnit(entry)) {
                candidateUnitPositions.push(unitPosition);
            }
        }

        return candidateUnitPositions;
    }

    protected abstract findInUnits(index: UnitValueIndex, base: FishBaseInterface, targetCell?: CellInterface): TechniqueResultInterface[];

    protected abstract isCandidateUnit(entry: UnitValueEntryInterface): boolean;
}
