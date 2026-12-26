import { isDefined, isEmptyArray, isNotEmptyArray } from '@rnw-community/shared';

import { getIndexedCell } from '../util/get-indexed-cell.util';
import { getMaskValues } from '../util/get-mask-values.util';
import { isSameCell } from '../util/is-same-cell.util';

import { BoardGeometry } from './board-geometry.class';

import type { CandidateEliminationInterface } from '../interface/candidate-elimination.interface';
import type { CandidateUnitInterface } from '../interface/candidate-unit.interface';
import type { TechniqueResultInterface } from '../interface/technique-result.interface';
import type { CandidateMapType } from '../type/candidate-map.type';
import type { CellInterface, FieldInterface, Sudoku, SudokuConfigInterface } from '@suuudokuuu/generator';

const emptyCandidates: readonly number[] = Object.freeze([]);
const emptyCells: readonly CellInterface[] = Object.freeze([]);
const emptyCandidateMap: CandidateMapType = Object.freeze({});

export class CandidateContext {
    readonly geometry: BoardGeometry;

    private hasCappedSearch = false;
    private readonly candidatesByCellIndex: readonly (readonly number[])[];

    private cachedCells: readonly CellInterface[] | null = null;
    private cachedColumnCells: readonly (readonly CellInterface[])[] | null = null;
    private cachedGroupCells: ReadonlyMap<number, readonly CellInterface[]> | null = null;
    private cachedUnits: readonly CandidateUnitInterface[] | null = null;
    private cachedPeerCells: (readonly CellInterface[] | null)[] | null = null;

    constructor(
        private readonly config: SudokuConfigInterface,
        private readonly field: FieldInterface,
        candidateMap: CandidateMapType = {},
        candidatesByCellIndex?: readonly (readonly number[])[]
    ) {
        this.geometry = BoardGeometry.forBoard(config, field);
        this.candidatesByCellIndex = isDefined(candidatesByCellIndex) ? candidatesByCellIndex : this.createCandidatesFromMap(candidateMap);
    }

    get isSearchCapped(): boolean {
        return this.hasCappedSearch;
    }

    markSearchCapped(): void {
        this.hasCappedSearch = true;
    }

    getCandidates(cell: CellInterface): readonly number[] {
        return this.candidatesByCellIndex[this.geometry.getCellIndex(cell)] ?? emptyCandidates;
    }

    withEliminations(eliminations: readonly CandidateEliminationInterface[]): CandidateContext {
        if (isEmptyArray(eliminations)) {
            return this;
        }

        const nextCandidatesByCellIndex = [...this.candidatesByCellIndex];

        for (const { cell, value } of eliminations) {
            const cellIndex = this.geometry.getCellIndex(cell);

            const candidates = nextCandidatesByCellIndex[cellIndex] ?? emptyCandidates;

            if (cellIndex >= 0 && candidates.includes(value)) {
                nextCandidatesByCellIndex[cellIndex] = Object.freeze(candidates.filter(candidate => candidate !== value));
            }
        }

        return this.createContextWithSameField(nextCandidatesByCellIndex);
    }

    withPlacement(cell: CellInterface, value: number): CandidateContext {
        const placedCellIndex = this.geometry.getCellIndex(cell);
        const nextCandidatesByCellIndex = [...this.candidatesByCellIndex];

        if (placedCellIndex >= 0) {
            nextCandidatesByCellIndex[placedCellIndex] = emptyCandidates;

            for (const peerCellIndex of this.geometry.getPeerCellIndexes(placedCellIndex)) {
                const peerCandidates = this.candidatesByCellIndex[peerCellIndex] ?? emptyCandidates;

                if (peerCandidates.includes(value)) {
                    nextCandidatesByCellIndex[peerCellIndex] = Object.freeze(peerCandidates.filter(candidate => candidate !== value));
                }
            }
        }

        return new CandidateContext(this.config, this.createFieldWithValue(cell, value), emptyCandidateMap, nextCandidatesByCellIndex);
    }

    withPlacements(placements: readonly Pick<TechniqueResultInterface, 'cell' | 'value'>[], candidateMasks: Uint16Array): CandidateContext {
        const field = this.field.map(row => [...row]);

        for (const { cell, value } of placements) {
            const row = field.find((_row, rowIndex) => rowIndex === cell.y);

            if (isDefined(row)) {
                row[cell.x] = { ...cell, value };
            }
        }

        return new CandidateContext(
            this.config,
            field,
            emptyCandidateMap,
            Array.from(candidateMasks, mask => (mask === 0 ? emptyCandidates : Object.freeze(getMaskValues(mask, this.config.fieldSize))))
        );
    }

    isBlankCell(cell: CellInterface): boolean {
        return cell.value === this.config.blankCellValue;
    }

    hasContradiction(): boolean {
        return this.getCells().some((cell, cellIndex) => this.isBlankCell(cell) && isEmptyArray(this.candidatesByCellIndex[cellIndex]));
    }

    isSolved(): boolean {
        return this.getCells().every(cell => !this.isBlankCell(cell));
    }

    getCells(): readonly CellInterface[] {
        this.cachedCells ??= this.field.flat();

        return this.cachedCells;
    }

    getBlankCells(): CellInterface[] {
        return this.getCells().filter((_, cellIndex) => isNotEmptyArray(this.candidatesByCellIndex[cellIndex]));
    }

    getValues(): readonly number[] {
        return this.geometry.values;
    }

    getRowCells(rowIndex: number): readonly CellInterface[] {
        return this.field[rowIndex] ?? emptyCells;
    }

    getColumnCells(columnIndex: number): readonly CellInterface[] {
        const cells = this.getCells();

        this.cachedColumnCells ??= Array.from({ length: this.config.fieldSize }, (_, index) =>
            this.geometry.getColumnCellIndexes(index).map(cellIndex => getIndexedCell(cells, cellIndex))
        );

        return this.cachedColumnCells[columnIndex] ?? emptyCells;
    }

    getGroupCells(cell: Pick<CellInterface, 'group'>): readonly CellInterface[] {
        return this.getCachedGroupCells().get(cell.group) ?? [];
    }

    getUnits(): readonly CandidateUnitInterface[] {
        const cells = this.getCells();

        this.cachedUnits ??= this.geometry.unitDescriptors.map(unitDescriptor => ({
            type: unitDescriptor.type,
            index: unitDescriptor.index,
            cells: unitDescriptor.cellIndexes.map(cellIndex => getIndexedCell(cells, cellIndex))
        }));

        return this.cachedUnits;
    }

    getPeers(cell: CellInterface): readonly CellInterface[] {
        const cellIndex = this.geometry.getCellIndex(cell);

        return cellIndex < 0 ? [] : this.getCachedCellPeers(cellIndex);
    }

    getCommonPeers(cells: readonly CellInterface[]): CellInterface[] {
        const [firstCell] = cells;

        if (!isDefined(firstCell)) {
            return [];
        }

        const otherCells = cells.slice(1);

        const allCells = this.getCells();
        const firstCellIndex = this.geometry.getCellIndex(firstCell);
        const otherCellIndexes = otherCells.map(cell => this.geometry.getCellIndex(cell));

        return this.geometry
            .getPeerCellIndexes(firstCellIndex)
            .filter(peerCellIndex => otherCellIndexes.every(otherCellIndex => this.geometry.arePeers(otherCellIndex, peerCellIndex)))
            .map(peerCellIndex => getIndexedCell(allCells, peerCellIndex));
    }

    private createCandidatesFromMap(candidateMap: CandidateMapType): readonly (readonly number[])[] {
        const candidatesByCellIndex: (readonly number[])[] = [];

        for (let cellIndex = 0; cellIndex < this.geometry.cellCount; cellIndex += 1) {
            candidatesByCellIndex.push(emptyCandidates);
        }

        for (const row of this.field) {
            for (const cell of row) {
                const candidates = candidateMap[CandidateContext.getCellKey(cell)];

                if (isDefined(candidates)) {
                    candidatesByCellIndex[this.geometry.getCellIndex(cell)] = Object.freeze([...candidates]);
                }
            }
        }

        return candidatesByCellIndex;
    }

    private getCachedGroupCells(): ReadonlyMap<number, readonly CellInterface[]> {
        if (isDefined(this.cachedGroupCells)) {
            return this.cachedGroupCells;
        }

        const cells = this.getCells();
        const groupCells = new Map<number, CellInterface[]>();

        for (const unitDescriptor of this.geometry.unitDescriptors) {
            if (unitDescriptor.type === 'group') {
                groupCells.set(
                    unitDescriptor.index,
                    unitDescriptor.cellIndexes.map(cellIndex => getIndexedCell(cells, cellIndex))
                );
            }
        }

        this.cachedGroupCells = groupCells;

        return groupCells;
    }

    private getCachedCellPeers(cellIndex: number): readonly CellInterface[] {
        this.cachedPeerCells ??= Array.from({ length: this.geometry.cellCount }, () => null);

        const cachedCellPeers = this.cachedPeerCells[cellIndex];

        if (isDefined(cachedCellPeers)) {
            return cachedCellPeers;
        }

        const cells = this.getCells();
        const peerCells = this.geometry.getPeerCellIndexes(cellIndex).map(peerCellIndex => getIndexedCell(cells, peerCellIndex));

        this.cachedPeerCells[cellIndex] = peerCells;

        return peerCells;
    }

    private createContextWithSameField(candidatesByCellIndex: readonly (readonly number[])[]): CandidateContext {
        const context = new CandidateContext(this.config, this.field, emptyCandidateMap, candidatesByCellIndex);

        context.cachedCells = this.cachedCells;
        context.cachedColumnCells = this.cachedColumnCells;
        context.cachedGroupCells = this.cachedGroupCells;
        context.cachedUnits = this.cachedUnits;
        context.cachedPeerCells = this.cachedPeerCells;

        return context;
    }

    private createFieldWithValue(cell: CellInterface, value: number): FieldInterface {
        return this.field.map((row, rowIndex) =>
            rowIndex === cell.y ? row.map(fieldCell => (isSameCell(fieldCell, cell) ? { ...fieldCell, value } : fieldCell)) : row
        );
    }

    static fromSudoku(sudoku: Sudoku): CandidateContext {
        const field = sudoku.Field.map(row => row.map(cell => ({ ...cell })));
        const geometry = BoardGeometry.forBoard(sudoku.Config, field);
        const candidatesByCellIndex: (readonly number[])[] = [];

        for (let cellIndex = 0; cellIndex < geometry.cellCount; cellIndex += 1) {
            candidatesByCellIndex.push(emptyCandidates);
        }

        for (const row of field) {
            for (const cell of row) {
                if (sudoku.isBlankCell(cell)) {
                    candidatesByCellIndex[geometry.getCellIndex(cell)] = Object.freeze(sudoku.getCellCandidates(cell));
                }
            }
        }

        return new CandidateContext(sudoku.Config, field, emptyCandidateMap, candidatesByCellIndex);
    }

    static getCellKey(cell: CellInterface): string {
        return `${cell.y}:${cell.x}`;
    }
}
