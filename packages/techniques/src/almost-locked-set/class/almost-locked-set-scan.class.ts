import { countMaskBits } from '../../@generic/util/count-mask-bits.util';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util';
import { getMaskPositions } from '../../@generic/util/get-mask-positions.util';
import { getMaskValues } from '../../@generic/util/get-mask-values.util';
import { getPositionBit } from '../../@generic/util/get-position-bit.util';
import { hasMaskValue } from '../../@generic/util/has-mask-value.util';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { UnitValueIndex } from '../../@generic/class/unit-value-index.class';
import type { AlmostLockedSetInterface } from '../interface/almost-locked-set.interface';
import type { ValueGroupInterface } from '../interface/value-group.interface';

const noCellIndex = -1;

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

        for (const [unitPosition, { cellIndexes }] of context.geometry.unitDescriptors.entries()) {
            this.scanUnit(unitPosition, cellIndexes);
        }
    }

    getLinkedSetPositions(group: ValueGroupInterface): readonly number[] {
        const links = this.linksByGroup.get(group) ?? this.createLinks(group);

        this.linksByGroup.set(group, links);

        return links;
    }

    private scanUnit(unitPosition: number, cellIndexes: readonly number[]): void {
        const masks = cellIndexes.map(cellIndex => this.index.candidateMasks[cellIndex] ?? 0);
        const positions = this.context.geometry.values.map(value => value - 1).filter(position => countMaskBits(masks[position] ?? 0) > 1);
        const groupsByKey = new Map<number, ValueGroupInterface>();
        const visit = (start: number, parentPositionMask: number, parentValueMask: number, cellCount: number): void => {
            for (let order = start; order < positions.length; order += 1) {
                const position = positions[order] ?? 0;
                const positionMask = parentPositionMask | getPositionBit(position);
                const valueMask = parentValueMask | (masks[position] ?? 0);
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
        const unitCellIndexes = unitDescriptors[unitPosition]?.cellIndexes ?? [];
        const cellIndexes = getMaskPositions(positionMask).map(position => unitCellIndexes[position] ?? noCellIndex);

        if (cellIndexes.length <= maxGroupSpan) {
            const setKey = cellIndexes.join(',');

            if (this.sharedSetKeys.has(setKey)) {
                return;
            }

            this.sharedSetKeys.add(setKey);
        }

        const valueGroups = getMaskValues(valueMask, values.length).map(value => {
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
        const unitCellIndexes = geometry.unitDescriptors[unitPosition]?.cellIndexes ?? [];
        const cellIndexes = getMaskPositions(valuePositionMask).map(position => unitCellIndexes[position] ?? noCellIndex);
        const [firstCellIndex = noCellIndex, ...otherCellIndexes] = cellIndexes;
        const candidateKey = this.getCandidateKey(firstCellIndex, value);
        const valueGroup = {
            value,
            cellIndexes,
            seerCellIndexes: geometry
                .getPeerCellIndexes(firstCellIndex)
                .filter(
                    peerCellIndex =>
                        hasMaskValue(candidateMasks[peerCellIndex] ?? 0, value) &&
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
        let linkRank = this.seerRanks[cellIndexes[0] ?? noCellIndex] ?? 0;

        for (const cellIndex of cellIndexes) {
            const rank = this.seerRanks[cellIndex] ?? 0;

            linkRank = rank === 0 ? 0 : Math.min(linkRank, rank);
        }

        return linkRank;
    }

    private getCandidateKey(cellIndex: number, value: number): number {
        return cellIndex * this.valueSlotCount + value;
    }
}
