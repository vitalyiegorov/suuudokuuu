import { getContextUnitValueIndex } from '../../../@generic/utils/context-scan-state.util';
import { countMaskBits } from '../../../@generic/utils/count-mask-bits.util';
import { getMaskPositions } from '../../../@generic/utils/get-mask-positions.util';
import { getMaskValues } from '../../../@generic/utils/get-mask-values.util';
import { getPositionBit } from '../../../@generic/utils/get-position-bit.util';
import { hasMaskValue } from '../../../@generic/utils/has-mask-value.util';

import type { CandidateContext } from '../../../@generic/classes/candidate-context/candidate-context';
import type { UnitValueIndex } from '../../../@generic/classes/unit-value-index/unit-value-index';
import type { AlmostLockedSetInterface } from '../../interfaces/almost-locked-set.interface';
import type { ValueGroupInterface } from '../../interfaces/value-group.interface';

export class AlmostLockedSetScan {
    readonly almostLockedSets: AlmostLockedSetInterface[] = [];

    private readonly index: UnitValueIndex;
    private readonly valueSlotCount: number;
    private readonly seerRanks: number[];
    private readonly sharedSetKeys = new Set<string>();
    private readonly groupsByFirstCandidate: ValueGroupInterface[][] = [];
    private readonly linksByGroup = new Map<ValueGroupInterface, readonly number[]>();

    constructor(private readonly context: CandidateContext) {
        this.index = getContextUnitValueIndex(context);
        this.valueSlotCount = context.getValues().length + 1;
        this.seerRanks = new Array<number>(context.geometry.cellCount).fill(0);

        for (let unitPosition = 0; unitPosition < context.geometry.unitDescriptors.length; unitPosition += 1) {
            this.scanUnit(unitPosition);
        }
    }

    getLinkedSetPositions(group: ValueGroupInterface): readonly number[] {
        const links = this.linksByGroup.get(group) ?? this.createLinks(group);

        this.linksByGroup.set(group, links);

        return links;
    }

    private scanUnit(unitPosition: number): void {
        const { cellIndexes } = this.context.geometry.unitDescriptors[unitPosition];
        const masks = cellIndexes.map(cellIndex => this.index.candidateMasks[cellIndex]);
        const positions = this.context.geometry.values.map(value => value - 1).filter(position => countMaskBits(masks[position]) > 1);
        const groupsByKey = new Map<number, ValueGroupInterface>();
        const visit = (start: number, parentPositionMask: number, parentValueMask: number, cellCount: number): void => {
            for (let order = start; order < positions.length; order += 1) {
                /* oxlint-disable no-bitwise -- extends the chosen cells and their candidate values by one cell */
                const positionMask = parentPositionMask | getPositionBit(positions[order]);
                const valueMask = parentValueMask | masks[positions[order]];
                /* oxlint-enable no-bitwise */
                const spareValueCount = countMaskBits(valueMask) - cellCount;

                if (spareValueCount === 1 && cellCount < positions.length) {
                    this.addSet(unitPosition, positionMask, valueMask, groupsByKey);
                }

                if (spareValueCount <= positions.length - order) {
                    visit(order + 1, positionMask, valueMask, cellCount + 1);
                }
            }
        };

        visit(0, 0, 0, 1);
    }

    private addSet(unitPosition: number, positionMask: number, valueMask: number, groupsByKey: Map<number, ValueGroupInterface>): void {
        const { maxGroupSpan, unitDescriptors, values } = this.context.geometry;
        const cellIndexes = getMaskPositions(positionMask).map(position => unitDescriptors[unitPosition].cellIndexes[position]);

        if (cellIndexes.length <= maxGroupSpan) {
            const setKey = cellIndexes.join(',');

            if (this.sharedSetKeys.has(setKey)) {
                return;
            }

            this.sharedSetKeys.add(setKey);
        }

        const valueGroups = getMaskValues(valueMask, values.length).map(value => {
            // oxlint-disable-next-line no-bitwise -- keeps the cells of the set that hold the value
            const valuePositionMask = positionMask & this.index.getPositionMask(unitPosition, value);
            const groupKey = valuePositionMask * this.valueSlotCount + value;
            const valueGroup = groupsByKey.get(groupKey) ?? this.createValueGroup(unitPosition, valuePositionMask, value);

            groupsByKey.set(groupKey, valueGroup);
            valueGroup.setPositions.push(this.almostLockedSets.length);

            return valueGroup;
        });

        this.almostLockedSets.push({ cellIndexes, valueGroups });
    }

    private createValueGroup(unitPosition: number, valuePositionMask: number, value: number): ValueGroupInterface {
        const { geometry } = this.context;
        const { candidateMasks } = this.index;
        const unitCellIndexes = geometry.unitDescriptors[unitPosition].cellIndexes;
        const cellIndexes = getMaskPositions(valuePositionMask).map(position => unitCellIndexes[position]);
        const [firstCellIndex, ...otherCellIndexes] = cellIndexes;
        const candidateKey = this.getCandidateKey(firstCellIndex, value);
        const valueGroup = {
            value,
            cellIndexes,
            seerCellIndexes: geometry
                .getPeerCellIndexes(firstCellIndex)
                .filter(
                    peerCellIndex =>
                        hasMaskValue(candidateMasks[peerCellIndex], value) &&
                        otherCellIndexes.every(otherCellIndex => geometry.arePeers(otherCellIndex, peerCellIndex))
                ),
            setPositions: []
        };

        this.groupsByFirstCandidate[candidateKey] ??= [];
        this.groupsByFirstCandidate[candidateKey].push(valueGroup);

        return valueGroup;
    }

    private createLinks({ value, seerCellIndexes }: ValueGroupInterface): number[] {
        const links: { readonly rank: number; readonly setPosition: number }[] = [];

        seerCellIndexes.forEach((cellIndex, position) => {
            this.seerRanks[cellIndex] = position + 1;
        });

        for (const seerCellIndex of seerCellIndexes) {
            for (const { cellIndexes, setPositions } of this.groupsByFirstCandidate[this.getCandidateKey(seerCellIndex, value)] ?? []) {
                const rank = this.getLinkRank(cellIndexes);

                if (rank > 0) {
                    links.push(...setPositions.map(setPosition => ({ rank, setPosition })));
                }
            }
        }

        for (const cellIndex of seerCellIndexes) {
            this.seerRanks[cellIndex] = 0;
        }

        return links
            .sort((left, right) => left.rank - right.rank || right.setPosition - left.setPosition)
            .map(({ setPosition }) => setPosition);
    }

    private getLinkRank(cellIndexes: readonly number[]): number {
        let linkRank = this.seerRanks[cellIndexes[0]];

        for (const cellIndex of cellIndexes) {
            linkRank = this.seerRanks[cellIndex] === 0 ? 0 : Math.min(linkRank, this.seerRanks[cellIndex]);
        }

        return linkRank;
    }

    private getCandidateKey(cellIndex: number, value: number): number {
        return cellIndex * this.valueSlotCount + value;
    }
}
