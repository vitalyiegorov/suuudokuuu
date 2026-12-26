import { isEmptyArray } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { countMaskBits } from '../../@generic/util/count-mask-bits.util.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getMaskPositions } from '../../@generic/util/get-mask-positions.util.ts';
import { getMaskValues } from '../../@generic/util/get-mask-values.util.ts';
import { getPositionBit } from '../../@generic/util/get-position-bit.util.ts';
import { hasMaskValue } from '../../@generic/util/has-mask-value.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { UnitValueIndex } from '../../@generic/class/unit-value-index.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { AlmostLockedSetInterface } from '../interface/almost-locked-set.interface.ts';
import type { ValueGroupInterface } from '../interface/value-group.interface.ts';

const noCellIndex = -1;

export class AlmostLockedSetScan {
    readonly almostLockedSets: AlmostLockedSetInterface[] = [];

    private readonly index: UnitValueIndex;
    private readonly valueSlotCount: number;
    private readonly seerRanks: number[];
    private readonly sharedSetKeys = new Set<string>();
    private readonly groupsByKey = new Map<number, ValueGroupInterface>();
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

    createResults(first: AlmostLockedSetInterface, second: AlmostLockedSetInterface, restrictedValue: number): TechniqueResultInterface[] {
        const { context } = this;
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

        return createEliminationResults(SolutionTechniqueEnum.ALSXZ, eliminations, patternCells).map(result => ({
            ...result,
            patternCandidates: patternCells.flatMap(cell =>
                context
                    .getCandidates(cell)
                    .filter(value => patternValues.has(value))
                    .map(value => ({ cell, value }))
            )
        }));
    }

    private scanUnit(unitPosition: number, cellIndexes: readonly number[]): void {
        const masks = cellIndexes.map(cellIndex => this.index.candidateMasks[cellIndex] ?? 0);
        const positions = this.context.geometry.values.map(value => value - 1).filter(position => countMaskBits(masks[position] ?? 0) > 1);
        const visit = (start: number, parentPositionMask: number, parentValueMask: number): void => {
            const cellCount = countMaskBits(parentPositionMask) + 1;

            for (let order = start; order < positions.length; order += 1) {
                const position = positions[order] ?? 0;
                const positionMask = parentPositionMask | getPositionBit(position);
                const valueMask = parentValueMask | (masks[position] ?? 0);
                const spareValueCount = countMaskBits(valueMask) - cellCount;

                if (spareValueCount === 1 && cellCount < positions.length) {
                    this.addSet(unitPosition, positionMask, valueMask);
                }

                if (spareValueCount <= positions.length - order) {
                    visit(order + 1, positionMask, valueMask);
                }
            }
        };

        visit(0, 0, 0);
        this.groupsByKey.clear();
    }

    private addSet(unitPosition: number, positionMask: number, valueMask: number): void {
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
            const valueGroup = this.groupsByKey.get(groupKey) ?? this.createValueGroup(unitPosition, valuePositionMask, value);

            this.groupsByKey.set(groupKey, valueGroup);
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

        links.sort((left, right) => left.rank - right.rank || right.setPosition - left.setPosition);

        return links.map(({ setPosition }) => setPosition);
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
