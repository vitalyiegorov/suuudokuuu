import {
    BOX_BY_CELL,
    COLUMN_BY_CELL,
    GRID_BLANK_VALUE,
    GRID_CELL_COUNT,
    GRID_DIGIT_MASK,
    GRID_SIZE,
    ROW_BY_CELL
} from '@suuudokuuu/solver-core';

import { ALL_UNIT_CELLS } from '../constant/all-unit-cells.constant.ts';
import { bitForDigit } from '../util/bit-for-digit.util.ts';
import { digitForBit } from '../util/digit-for-bit.util.ts';

const NO_CANDIDATES = 0;
const UNIT_COUNT = GRID_SIZE * 3;
const UNIT_INDEX_BITS = 5;
const UNIT_INDEX_MASK = 0x1f;
const PACKED_UNITS_BY_CELL = Uint16Array.from(
    ROW_BY_CELL,
    (row, cell) =>
        row |
        ((GRID_SIZE + (COLUMN_BY_CELL[cell] ?? 0)) << UNIT_INDEX_BITS) |
        ((GRID_SIZE * 2 + (BOX_BY_CELL[cell] ?? 0)) << (UNIT_INDEX_BITS * 2))
);

export class BitmaskGridState {
    private assignmentCount = 0;

    private readonly unitMasks = new Uint16Array(UNIT_COUNT);
    private readonly cells = new Uint8Array(GRID_CELL_COUNT);
    private readonly assignmentTrail = new Uint8Array(GRID_CELL_COUNT);
    private readonly admittedOnceAndTwice = new Uint32Array(UNIT_COUNT);

    get trailLength(): number {
        return this.assignmentCount;
    }

    reset(): void {
        this.unitMasks.fill(NO_CANDIDATES);
        this.cells.fill(GRID_BLANK_VALUE);
        this.assignmentCount = 0;
    }

    isBlank(cell: number): boolean {
        return this.cells[cell] === GRID_BLANK_VALUE;
    }

    candidatesFor(cell: number): number {
        const { unitMasks } = this;
        const units = PACKED_UNITS_BY_CELL[cell] ?? 0;
        const rowMask = unitMasks[units & UNIT_INDEX_MASK] ?? 0;
        const columnMask = unitMasks[(units >> UNIT_INDEX_BITS) & UNIT_INDEX_MASK] ?? 0;
        const boxMask = unitMasks[units >> (UNIT_INDEX_BITS * 2)] ?? 0;

        return ~(rowMask | columnMask | boxMask) & GRID_DIGIT_MASK;
    }

    place(cell: number, bit: number): boolean {
        const { unitMasks } = this;
        const units = PACKED_UNITS_BY_CELL[cell] ?? 0;
        const row = units & UNIT_INDEX_MASK;
        const column = (units >> UNIT_INDEX_BITS) & UNIT_INDEX_MASK;
        const box = units >> (UNIT_INDEX_BITS * 2);
        const rowMask = unitMasks[row] ?? 0;
        const columnMask = unitMasks[column] ?? 0;
        const boxMask = unitMasks[box] ?? 0;

        if ((~(rowMask | columnMask | boxMask) & GRID_DIGIT_MASK & bit) === NO_CANDIDATES) {
            return false;
        }

        this.cells[cell] = digitForBit(bit);
        unitMasks[row] = rowMask | bit;
        unitMasks[column] = columnMask | bit;
        unitMasks[box] = boxMask | bit;

        return true;
    }

    remove(cell: number, bit: number): void {
        const { unitMasks } = this;
        const units = PACKED_UNITS_BY_CELL[cell] ?? 0;
        const row = units & UNIT_INDEX_MASK;
        const column = (units >> UNIT_INDEX_BITS) & UNIT_INDEX_MASK;
        const box = units >> (UNIT_INDEX_BITS * 2);

        this.cells[cell] = GRID_BLANK_VALUE;
        unitMasks[row] = (unitMasks[row] ?? 0) & ~bit;
        unitMasks[column] = (unitMasks[column] ?? 0) & ~bit;
        unitMasks[box] = (unitMasks[box] ?? 0) & ~bit;
    }

    assignSingles(): boolean {
        let previousAssignmentCount = -1;

        while (this.assignmentCount !== previousAssignmentCount) {
            previousAssignmentCount = this.assignmentCount;

            if (!this.assignNakedSingles() || !this.assignHiddenSingles()) {
                return false;
            }
        }

        return true;
    }

    undoTo(mark: number): void {
        while (this.assignmentCount > mark) {
            this.assignmentCount -= 1;
            const cell = this.assignmentTrail[this.assignmentCount] ?? 0;

            this.remove(cell, bitForDigit(this.cells[cell] ?? GRID_BLANK_VALUE));
        }
    }

    writeSolutionInto(target: Uint8Array): void {
        target.set(this.cells);
    }

    private assign(cell: number, bit: number): void {
        this.place(cell, bit);
        this.assignmentTrail[this.assignmentCount] = cell;
        this.assignmentCount += 1;
    }

    private assignNakedSingles(): boolean {
        const { admittedOnceAndTwice, cells, unitMasks } = this;

        admittedOnceAndTwice.fill(NO_CANDIDATES);

        for (let cell = 0; cell < GRID_CELL_COUNT; cell += 1) {
            if (cells[cell] === GRID_BLANK_VALUE) {
                const units = PACKED_UNITS_BY_CELL[cell] ?? 0;
                const row = units & UNIT_INDEX_MASK;
                const column = (units >> UNIT_INDEX_BITS) & UNIT_INDEX_MASK;
                const box = units >> (UNIT_INDEX_BITS * 2);
                const candidates = ~((unitMasks[row] ?? 0) | (unitMasks[column] ?? 0) | (unitMasks[box] ?? 0)) & GRID_DIGIT_MASK;

                if (candidates === NO_CANDIDATES) {
                    return false;
                }

                if ((candidates & (candidates - 1)) === NO_CANDIDATES) {
                    this.assign(cell, candidates);
                } else {
                    const rowAdmitted = admittedOnceAndTwice[row] ?? 0;
                    const columnAdmitted = admittedOnceAndTwice[column] ?? 0;
                    const boxAdmitted = admittedOnceAndTwice[box] ?? 0;

                    admittedOnceAndTwice[row] = rowAdmitted | candidates | ((rowAdmitted & candidates) << GRID_SIZE);
                    admittedOnceAndTwice[column] = columnAdmitted | candidates | ((columnAdmitted & candidates) << GRID_SIZE);
                    admittedOnceAndTwice[box] = boxAdmitted | candidates | ((boxAdmitted & candidates) << GRID_SIZE);
                }
            }
        }

        return true;
    }

    private assignHiddenSingles(): boolean {
        const { admittedOnceAndTwice, unitMasks } = this;

        for (let unit = 0; unit < UNIT_COUNT; unit += 1) {
            const admitted = admittedOnceAndTwice[unit] ?? 0;
            const placed = unitMasks[unit] ?? 0;

            if (((admitted & GRID_DIGIT_MASK) | placed) !== GRID_DIGIT_MASK) {
                return false;
            }

            let singles = admitted & ~(admitted >> GRID_SIZE) & ~placed & GRID_DIGIT_MASK;

            while (singles !== NO_CANDIDATES) {
                const bit = singles & -singles;

                if (!this.assignHiddenSingle(unit, bit)) {
                    return false;
                }

                singles &= ~bit;
            }
        }

        return true;
    }

    private assignHiddenSingle(unit: number, bit: number): boolean {
        const unitEnd = (unit + 1) * GRID_SIZE;

        for (let position = unit * GRID_SIZE; position < unitEnd; position += 1) {
            const cell = ALL_UNIT_CELLS[position] ?? 0;

            if (this.cells[cell] === GRID_BLANK_VALUE && (this.candidatesFor(cell) & bit) !== NO_CANDIDATES) {
                this.assign(cell, bit);

                return true;
            }
        }

        return false;
    }
}
