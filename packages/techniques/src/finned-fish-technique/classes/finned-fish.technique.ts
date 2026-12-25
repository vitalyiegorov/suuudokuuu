import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { AbstractFishTechnique } from '../../@generic/classes/abstract-fish-technique';
import { countMaskBits } from '../../@generic/utils/count-mask-bits.util';
import { createEliminationResults } from '../../@generic/utils/create-elimination-results.util';
import { getCombinations } from '../../@generic/utils/get-combinations.util';
import { getMaskPositions } from '../../@generic/utils/get-mask-positions.util';
import { getPositionBit } from '../../@generic/utils/get-position-bit.util';

import type { UnitValueIndex } from '../../@generic/classes/unit-value-index/unit-value-index';
import type { FinnedFishTechniqueDescriptorInterface } from '../../@generic/interfaces/finned-fish-technique-descriptor.interface';
import type { TechniqueResultInterface } from '../../@generic/interfaces/technique-result.interface';
import type { UnitValueEntryInterface } from '../../@generic/interfaces/unit-value-entry.interface';
import type { FishBaseType } from '../../@generic/types/fish-base.type';
import type { CellInterface } from '@suuudokuuu/generator';

const noGroup = -1;

interface FinScanInterface {
    readonly coverMask: number;
    readonly finMask: number;
    readonly targetCell?: CellInterface;
}

const getFinMasks = (possibleFinMask: number, finCount: number): readonly number[] => {
    const possibleFinCount = countMaskBits(possibleFinMask);

    if (possibleFinCount <= finCount) {
        return possibleFinCount === finCount ? [possibleFinMask] : [];
    }

    return getCombinations(getMaskPositions(possibleFinMask).map(getPositionBit), finCount)
        .map(positionBits => positionBits.reduce((mask, positionBit) => mask + positionBit, 0))
        .reverse();
};

export class FinnedFishTechnique extends AbstractFishTechnique<FinnedFishTechniqueDescriptorInterface> {
    private get sashimi(): boolean {
        return this.descriptor.sashimi;
    }

    protected override isCandidateUnit(entry: UnitValueEntryInterface): boolean {
        const candidateCellCount = entry.cells.length;

        return candidateCellCount > 0 && candidateCellCount - this.getLargestGroupCellCount(entry) <= this.size;
    }

    protected findInUnits(index: UnitValueIndex, base: FishBaseType, targetCell?: CellInterface): TechniqueResultInterface[] {
        const possibleCoverMask = this.getCoverMask(index, base);
        const finCount = countMaskBits(possibleCoverMask) - this.size;
        const results: TechniqueResultInterface[] = [];

        if (finCount < 1 || finCount > index.geometry.maxGroupSpan) {
            return results;
        }

        for (const groupSpanMask of index.geometry.groupSpanMasks[base.baseType]) {
            // oxlint-disable-next-line no-bitwise -- keeps the cover lines that cross one group, the only place fins can share
            for (const finMask of getFinMasks(possibleCoverMask & groupSpanMask, finCount)) {
                results.push(...this.findWithFins(index, base, { coverMask: possibleCoverMask - finMask, finMask, targetCell }));
            }
        }

        return results;
    }

    private findWithFins(index: UnitValueIndex, base: FishBaseType, scan: FinScanInterface): TechniqueResultInterface[] {
        const { coverMask, finMask, targetCell } = scan;
        const finGroup = this.getFinGroup(index, base, scan);

        if (finGroup === noGroup || this.sashimi !== this.isSashimiScan(index, base, coverMask)) {
            return [];
        }

        if (isDefined(targetCell) && !this.canReachTarget(base, coverMask, finGroup, targetCell)) {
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

    private canReachTarget(base: FishBaseType, coverMask: number, finGroup: number, targetCell: CellInterface): boolean {
        const targetCoverIndex = this.getCellIndexByLineType(targetCell, base.coverType);

        // oxlint-disable-next-line no-bitwise -- tests whether the target sits on a covered line
        return finGroup === targetCell.group && (coverMask & getPositionBit(targetCoverIndex)) !== 0;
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

    private getFinGroup(index: UnitValueIndex, base: FishBaseType, { coverMask, finMask }: FinScanInterface): number {
        let finGroup = noGroup;

        for (const unitPosition of base.unitPositions) {
            const positionMask = index.getPositionMask(unitPosition, base.value);

            /* oxlint-disable no-bitwise -- splits the base unit into covered body cells and uncovered fin cells */
            if ((positionMask & coverMask) === 0) {
                return noGroup;
            }

            if ((positionMask & finMask) !== 0) {
                const [finPosition] = getMaskPositions(positionMask & finMask);
                /* oxlint-enable no-bitwise */
                const { group } = index.units[unitPosition].cells[finPosition];

                if (finGroup !== noGroup && finGroup !== group) {
                    return noGroup;
                }

                finGroup = group;
            }
        }

        return finGroup;
    }

    private isSashimiScan(index: UnitValueIndex, base: FishBaseType, coverMask: number): boolean {
        return base.unitPositions.some(
            // oxlint-disable-next-line no-bitwise -- counts the covered body cells of the base unit
            unitPosition => countMaskBits(index.getPositionMask(unitPosition, base.value) & coverMask) === 1
        );
    }

    private getMaskCells(index: UnitValueIndex, base: FishBaseType, mask: number): CellInterface[] {
        return base.unitPositions.flatMap(unitPosition =>
            // oxlint-disable-next-line no-bitwise -- keeps the candidate cells of the base unit inside the mask
            getMaskPositions(index.getPositionMask(unitPosition, base.value) & mask).map(
                position => index.units[unitPosition].cells[position]
            )
        );
    }
}
