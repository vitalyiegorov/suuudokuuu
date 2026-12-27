import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { countMaskBits } from '../../@generic/util/count-mask-bits.util.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { forEachCombination } from '../../@generic/util/for-each-combination.util.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getMaskPositions } from '../../@generic/util/get-mask-positions.util.ts';
import { getPositionBit } from '../../@generic/util/get-position-bit.util.ts';
import { AbstractFishTechnique } from '../class/abstract-fish-technique.class.ts';

import type { UnitValueIndex } from '../../@generic/class/unit-value-index.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { UnitValueEntryInterface } from '../../@generic/interface/unit-value-entry.interface.ts';
import type { FinnedFishTechniqueDescriptorInterface } from '../interface/finned-fish-technique-descriptor.interface.ts';
import type { FishBaseInterface } from '../interface/fish-base.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

const noGroup = -1;

interface FinScanInterface {
    readonly coverMask: number;
    readonly finMask: number;
    readonly targetCell: CellInterface | undefined;
}

const getFinMasks = (possibleFinMask: number, finCount: number): readonly number[] => {
    const possibleFinCount = countMaskBits(possibleFinMask);

    if (possibleFinCount <= finCount) {
        return possibleFinCount === finCount ? [possibleFinMask] : [];
    }

    const finMasks: number[] = [];

    forEachCombination(getMaskPositions(possibleFinMask).map(getPositionBit), finCount, positionBits => {
        finMasks.unshift(positionBits.reduce((mask, positionBit) => mask + positionBit, 0));
    });

    return finMasks;
};

export class FinnedFishTechnique extends AbstractFishTechnique<FinnedFishTechniqueDescriptorInterface> {
    private get sashimi(): boolean {
        return this.descriptor.sashimi;
    }

    protected override isCandidateUnit(entry: UnitValueEntryInterface): boolean {
        const candidateCellCount = entry.cells.length;

        return candidateCellCount > 0 && candidateCellCount - this.getLargestGroupCellCount(entry) <= this.size;
    }

    protected findInUnits(index: UnitValueIndex, base: FishBaseInterface, targetCell?: CellInterface): TechniqueResultInterface[] {
        const possibleCoverMask = this.getCoverMask(index, base);
        const finCount = countMaskBits(possibleCoverMask) - this.size;
        const results: TechniqueResultInterface[] = [];

        if (finCount < 1 || finCount > index.geometry.maxGroupSpan) {
            return results;
        }

        for (const groupSpanMask of index.geometry.groupSpanMasks[base.baseType]) {
            for (const finMask of getFinMasks(possibleCoverMask & groupSpanMask, finCount)) {
                results.push(...this.findWithFins(index, base, { coverMask: possibleCoverMask - finMask, finMask, targetCell }));
            }
        }

        return results;
    }

    private findWithFins(index: UnitValueIndex, base: FishBaseInterface, scan: FinScanInterface): TechniqueResultInterface[] {
        const { coverMask, finMask, targetCell } = scan;
        const finGroup = this.getFinGroup(index, base, scan);

        if (finGroup === noGroup || this.sashimi !== this.isSashimiScan(index, base, coverMask)) {
            return [];
        }

        if (isDefined(targetCell) && (finGroup !== targetCell.group || !this.coversTarget(base, coverMask, targetCell))) {
            return [];
        }

        const eliminations = this.getCoverEliminations({
            index,
            coverIndexes: getMaskPositions(coverMask),
            coverType: base.coverType,
            baseType: base.baseType,
            baseIndexes: this.getBaseIndexes(index, base),
            value: base.value,
            isEligibleCell: cell => cell.group === finGroup,
            targetCell
        });

        return isNotEmptyArray(eliminations)
            ? createEliminationResults(this.technique, eliminations, [
                  ...this.getMaskCells(index, base, coverMask),
                  ...this.getMaskCells(index, base, finMask)
              ])
            : [];
    }

    private coversTarget(base: FishBaseInterface, coverMask: number, targetCell: CellInterface): boolean {
        const targetCoverIndex = this.getCellIndexByLineType(targetCell, base.coverType);

        return (coverMask & getPositionBit(targetCoverIndex)) !== 0;
    }

    private getLargestGroupCellCount(entry: UnitValueEntryInterface): number {
        let largestGroupCellCount = 0;

        for (const cell of entry.cells) {
            let groupCellCount = 0;

            for (const otherCell of entry.cells) {
                if (otherCell.group === cell.group) {
                    groupCellCount += 1;
                }
            }

            largestGroupCellCount = Math.max(largestGroupCellCount, groupCellCount);
        }

        return largestGroupCellCount;
    }

    private getFinGroup(index: UnitValueIndex, base: FishBaseInterface, { coverMask, finMask }: FinScanInterface): number {
        let finGroup = noGroup;

        for (const unitPosition of base.unitPositions) {
            const positionMask = index.getPositionMask(unitPosition, base.value);

            if ((positionMask & coverMask) === 0) {
                return noGroup;
            }

            if ((positionMask & finMask) !== 0) {
                const [finPosition = 0] = getMaskPositions(positionMask & finMask);
                const { group } = getIndexedCell(index.units[unitPosition]?.cells ?? [], finPosition);

                if (finGroup !== noGroup && finGroup !== group) {
                    return noGroup;
                }

                finGroup = group;
            }
        }

        return finGroup;
    }

    private isSashimiScan(index: UnitValueIndex, base: FishBaseInterface, coverMask: number): boolean {
        return base.unitPositions.some(unitPosition => countMaskBits(index.getPositionMask(unitPosition, base.value) & coverMask) === 1);
    }

    private getMaskCells(index: UnitValueIndex, base: FishBaseInterface, mask: number): CellInterface[] {
        return base.unitPositions.flatMap(unitPosition =>
            getMaskPositions(index.getPositionMask(unitPosition, base.value) & mask).map(position =>
                getIndexedCell(index.units[unitPosition]?.cells ?? [], position)
            )
        );
    }
}
