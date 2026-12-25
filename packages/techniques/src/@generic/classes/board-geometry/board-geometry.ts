import { isDefined } from '@rnw-community/shared';

import { getPositionBit } from '../../utils/get-position-bit.util';

import type { BoardUnitDescriptorInterface } from '../../interfaces/board-unit-descriptor.interface';
import type { UnitPlaceInterface } from '../../interfaces/unit-place.interface';
import type { CandidateUnitTypeType } from '../../types/candidate-unit-type.type';
import type { LineType } from '../../types/line.type';
import type { CellInterface, FieldInterface, SudokuConfigInterface } from '@suuudokuuu/generator';

const emptyCellIndexes: readonly number[] = Object.freeze([]);

const geometriesByConfig = new WeakMap<SudokuConfigInterface, BoardGeometry>();
const geometriesByLayoutKey = new Map<string, BoardGeometry>();

const getLayoutKey = (config: SudokuConfigInterface): string => `${config.fieldSize}:${config.fieldGroupWidth}:${config.fieldGroupHeight}`;

export class BoardGeometry {
    readonly cellCount: number;
    readonly cellIndexes: readonly number[];
    readonly values: readonly number[];
    readonly unitDescriptors: readonly BoardUnitDescriptorInterface[];
    readonly unitPlacesByCellIndex: readonly (readonly UnitPlaceInterface[])[];
    readonly maxGroupSpan: number;
    readonly groupSpanMasks: Readonly<Record<LineType, readonly number[]>>;
    readonly unitPositionsByType: Readonly<Record<CandidateUnitTypeType | 'line', readonly number[]>>;

    private readonly fieldSize: number;
    private readonly groupByCellIndex: readonly number[];
    private readonly lineCellIndexes: Readonly<Record<LineType, readonly (readonly number[])[]>>;
    private readonly groupCellIndexesByGroup: ReadonlyMap<number, readonly number[]>;
    private readonly peerCellIndexes: readonly (readonly number[])[];
    private readonly peerFlags: Uint8Array;

    constructor(config: SudokuConfigInterface, field: FieldInterface) {
        this.fieldSize = config.fieldSize;
        this.cellCount = this.fieldSize * this.fieldSize;
        this.cellIndexes = Array.from({ length: this.cellCount }, (_, cellIndex) => cellIndex);
        this.values = Array.from({ length: this.fieldSize }, (_, index) => index + 1);
        this.groupByCellIndex = this.createGroupByCellIndex(field);
        this.lineCellIndexes = { row: this.createRowCellIndexes(), column: this.createColumnCellIndexes() };
        this.groupCellIndexesByGroup = this.createGroupCellIndexesByGroup();
        this.unitDescriptors = this.createUnitDescriptors();
        this.unitPlacesByCellIndex = this.createUnitPlacesByCellIndex();
        this.unitPositionsByType = {
            row: this.createUnitPositions('row'),
            column: this.createUnitPositions('column'),
            group: this.createUnitPositions('group'),
            line: this.createUnitPositions('row', 'column')
        };
        this.maxGroupSpan = Math.max(config.fieldGroupWidth, config.fieldGroupHeight);
        this.groupSpanMasks = {
            row: this.createGroupSpanMasks(config.fieldGroupWidth),
            column: this.createGroupSpanMasks(config.fieldGroupHeight)
        };
        this.peerCellIndexes = this.createPeerCellIndexes();
        this.peerFlags = this.createPeerFlags();
    }

    getCellIndex(cell: Pick<CellInterface, 'x' | 'y'>): number {
        const isInsideBoard = cell.x >= 0 && cell.x < this.fieldSize && cell.y >= 0 && cell.y < this.fieldSize;

        return isInsideBoard ? cell.y * this.fieldSize + cell.x : -1;
    }

    getColumnCellIndexes(columnIndex: number): readonly number[] {
        return this.lineCellIndexes.column[columnIndex];
    }

    getGroupCellIndexes(groupIndex: number): readonly number[] {
        return this.groupCellIndexesByGroup.get(groupIndex) ?? emptyCellIndexes;
    }

    getPeerCellIndexes(cellIndex: number): readonly number[] {
        const peerCellIndexes = this.peerCellIndexes[cellIndex];

        return isDefined(peerCellIndexes) ? peerCellIndexes : emptyCellIndexes;
    }

    arePeers(cellIndex: number, otherCellIndex: number): boolean {
        return this.peerFlags[cellIndex * this.cellCount + otherCellIndex] === 1;
    }

    private createGroupSpanMasks(groupSpan: number): readonly number[] {
        const spanMask = getPositionBit(groupSpan) - 1;

        return Array.from(
            { length: this.fieldSize / groupSpan },
            (_, spanIndex) => spanMask * getPositionBit(spanIndex * groupSpan)
        ).reverse();
    }

    private createPeerFlags(): Uint8Array {
        const peerFlags = new Uint8Array(this.cellCount * this.cellCount);

        this.peerCellIndexes.forEach((peers, cellIndex) => {
            for (const peerCellIndex of peers) {
                peerFlags[cellIndex * this.cellCount + peerCellIndex] = 1;
            }
        });

        return peerFlags;
    }

    private createGroupByCellIndex(field: FieldInterface): readonly number[] {
        const groupByCellIndex: number[] = [];

        for (const row of field) {
            for (const cell of row) {
                groupByCellIndex[this.getCellIndex(cell)] = cell.group;
            }
        }

        return groupByCellIndex;
    }

    private createRowCellIndexes(): readonly (readonly number[])[] {
        return Array.from({ length: this.fieldSize }, (_, rowIndex) =>
            Array.from({ length: this.fieldSize }, (__, columnIndex) => rowIndex * this.fieldSize + columnIndex)
        );
    }

    private createColumnCellIndexes(): readonly (readonly number[])[] {
        return Array.from({ length: this.fieldSize }, (_, columnIndex) =>
            Array.from({ length: this.fieldSize }, (__, rowIndex) => rowIndex * this.fieldSize + columnIndex)
        );
    }

    private createGroupCellIndexesByGroup(): ReadonlyMap<number, readonly number[]> {
        const groupCellIndexesByGroup = new Map<number, number[]>();

        for (let cellIndex = 0; cellIndex < this.cellCount; cellIndex += 1) {
            const groupIndex = this.groupByCellIndex[cellIndex];
            const cellIndexes = groupCellIndexesByGroup.get(groupIndex);

            if (isDefined(cellIndexes)) {
                cellIndexes.push(cellIndex);
            } else {
                groupCellIndexesByGroup.set(groupIndex, [cellIndex]);
            }
        }

        return groupCellIndexesByGroup;
    }

    private createUnitDescriptors(): readonly BoardUnitDescriptorInterface[] {
        const unitDescriptors: BoardUnitDescriptorInterface[] = [];

        for (let index = 0; index < this.fieldSize; index += 1) {
            unitDescriptors.push({ type: 'row', index, cellIndexes: this.lineCellIndexes.row[index] });
            unitDescriptors.push({ type: 'column', index, cellIndexes: this.lineCellIndexes.column[index] });
        }

        const sortedGroupIndexes = [...this.groupCellIndexesByGroup.keys()].sort(
            (firstGroupIndex, secondGroupIndex) => firstGroupIndex - secondGroupIndex
        );

        for (const groupIndex of sortedGroupIndexes) {
            unitDescriptors.push({ type: 'group', index: groupIndex, cellIndexes: this.getGroupCellIndexes(groupIndex) });
        }

        return unitDescriptors;
    }

    private createUnitPositions(...unitTypes: readonly CandidateUnitTypeType[]): readonly number[] {
        return this.unitDescriptors.flatMap(({ type }, unitPosition) => (unitTypes.includes(type) ? [unitPosition] : []));
    }

    private createUnitPlacesByCellIndex(): readonly (readonly UnitPlaceInterface[])[] {
        const unitPlacesByCellIndex: UnitPlaceInterface[][] = Array.from({ length: this.cellCount }, () => []);

        this.unitDescriptors.forEach(({ cellIndexes }, unitPosition) => {
            cellIndexes.forEach((cellIndex, position) => {
                unitPlacesByCellIndex[cellIndex].push({ unitPosition, positionBit: getPositionBit(position) });
            });
        });

        return unitPlacesByCellIndex;
    }

    private createPeerCellIndexes(): readonly (readonly number[])[] {
        const peerCellIndexes: number[][] = [];

        for (let cellIndex = 0; cellIndex < this.cellCount; cellIndex += 1) {
            const rowIndex = Math.floor(cellIndex / this.fieldSize);
            const columnIndex = cellIndex % this.fieldSize;
            const candidatePeerIndexes = [
                ...this.lineCellIndexes.row[rowIndex],
                ...this.lineCellIndexes.column[columnIndex],
                ...this.getGroupCellIndexes(this.groupByCellIndex[cellIndex])
            ];
            const seenCellIndexes = new Set<number>();
            const peers: number[] = [];

            for (const peerCellIndex of candidatePeerIndexes) {
                if (peerCellIndex !== cellIndex && !seenCellIndexes.has(peerCellIndex)) {
                    seenCellIndexes.add(peerCellIndex);
                    peers.push(peerCellIndex);
                }
            }

            peerCellIndexes.push(peers);
        }

        return peerCellIndexes;
    }

    static forBoard(config: SudokuConfigInterface, field: FieldInterface): BoardGeometry {
        const cachedGeometry = geometriesByConfig.get(config);

        if (isDefined(cachedGeometry)) {
            return cachedGeometry;
        }

        const layoutKey = getLayoutKey(config);
        const layoutGeometry = geometriesByLayoutKey.get(layoutKey) ?? new BoardGeometry(config, field);

        geometriesByLayoutKey.set(layoutKey, layoutGeometry);
        geometriesByConfig.set(config, layoutGeometry);

        return layoutGeometry;
    }
}
