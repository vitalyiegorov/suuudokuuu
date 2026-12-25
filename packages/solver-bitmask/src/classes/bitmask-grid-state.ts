import {
    BOX_BY_CELL,
    COLUMN_BY_CELL,
    GRID_BLANK_VALUE,
    GRID_CELL_COUNT,
    GRID_DIGIT_MASK,
    GRID_SIZE,
    ROW_BY_CELL
} from '@suuudokuuu/solver-core';

import { ALL_UNIT_CELLS } from '../constants/unit-cells.constant';
import { bitForDigit, digitForBit } from '../utils/digit-bit.util';

const NO_CANDIDATES = 0;
const UNIT_COUNT = GRID_SIZE * 3;
const ROW_UNIT_BY_CELL = Uint8Array.from(ROW_BY_CELL);
const COLUMN_UNIT_BY_CELL = Uint8Array.from(COLUMN_BY_CELL, column => GRID_SIZE + column);
const BOX_UNIT_BY_CELL = Uint8Array.from(BOX_BY_CELL, box => GRID_SIZE * 2 + box);

/* oxlint-disable no-bitwise -- the grid state is a set of digit bitmasks */
export class BitmaskGridState {
    private assignmentCount = 0;

    private readonly unitMasks = new Uint16Array(UNIT_COUNT);
    private readonly cells = new Uint8Array(GRID_CELL_COUNT);
    private readonly assignmentTrail = new Uint8Array(GRID_CELL_COUNT);
    private readonly admittedOnce = new Uint16Array(UNIT_COUNT);
    private readonly admittedTwice = new Uint16Array(UNIT_COUNT);

    get trailLength(): number {
        return this.assignmentCount;
    }

    reset(): void {
        this.unitMasks.fill(NO_CANDIDATES);
        this.cells.fill(GRID_BLANK_VALUE);
        this.assignmentCount = 0;
    }

    valueAt(cell: number): number {
        return this.cells[cell];
    }

    candidatesFor(cell: number): number {
        const { unitMasks } = this;

        return (
            ~(unitMasks[ROW_UNIT_BY_CELL[cell]] | unitMasks[COLUMN_UNIT_BY_CELL[cell]] | unitMasks[BOX_UNIT_BY_CELL[cell]]) &
            GRID_DIGIT_MASK
        );
    }

    place(cell: number, bit: number): void {
        const { unitMasks } = this;

        this.cells[cell] = digitForBit(bit);
        unitMasks[ROW_UNIT_BY_CELL[cell]] |= bit;
        unitMasks[COLUMN_UNIT_BY_CELL[cell]] |= bit;
        unitMasks[BOX_UNIT_BY_CELL[cell]] |= bit;
    }

    remove(cell: number, bit: number): void {
        const { unitMasks } = this;

        this.cells[cell] = GRID_BLANK_VALUE;
        unitMasks[ROW_UNIT_BY_CELL[cell]] &= ~bit;
        unitMasks[COLUMN_UNIT_BY_CELL[cell]] &= ~bit;
        unitMasks[BOX_UNIT_BY_CELL[cell]] &= ~bit;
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
            const cell = this.assignmentTrail[this.assignmentCount];

            this.remove(cell, bitForDigit(this.cells[cell]));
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

    // oxlint-disable-next-line max-statements -- one pass over the blank cells assigns naked singles and counts the places left per unit
    private assignNakedSingles(): boolean {
        const { admittedOnce, admittedTwice, cells, unitMasks } = this;

        admittedOnce.fill(NO_CANDIDATES);
        admittedTwice.fill(NO_CANDIDATES);

        for (let cell = 0; cell < GRID_CELL_COUNT; cell += 1) {
            if (cells[cell] === GRID_BLANK_VALUE) {
                const row = ROW_UNIT_BY_CELL[cell];
                const column = COLUMN_UNIT_BY_CELL[cell];
                const box = BOX_UNIT_BY_CELL[cell];
                const candidates = ~(unitMasks[row] | unitMasks[column] | unitMasks[box]) & GRID_DIGIT_MASK;

                if (candidates === NO_CANDIDATES) {
                    return false;
                }

                if ((candidates & (candidates - 1)) === NO_CANDIDATES) {
                    this.assign(cell, candidates);
                } else {
                    admittedTwice[row] |= admittedOnce[row] & candidates;
                    admittedOnce[row] |= candidates;
                    admittedTwice[column] |= admittedOnce[column] & candidates;
                    admittedOnce[column] |= candidates;
                    admittedTwice[box] |= admittedOnce[box] & candidates;
                    admittedOnce[box] |= candidates;
                }
            }
        }

        return true;
    }

    private assignHiddenSingles(): boolean {
        const { admittedOnce, admittedTwice, unitMasks } = this;

        for (let unit = 0; unit < UNIT_COUNT; unit += 1) {
            if ((admittedOnce[unit] | unitMasks[unit]) !== GRID_DIGIT_MASK) {
                return false;
            }

            let singles = admittedOnce[unit] & ~admittedTwice[unit] & ~unitMasks[unit];

            while (singles !== NO_CANDIDATES) {
                const bit = singles & -singles;

                if (!this.assignHiddenSingle(ALL_UNIT_CELLS[unit], bit)) {
                    return false;
                }

                singles &= ~bit;
            }
        }

        return true;
    }

    private assignHiddenSingle(unitCells: Uint8Array, bit: number): boolean {
        for (let position = 0; position < GRID_SIZE; position += 1) {
            const cell = unitCells[position];

            if (this.cells[cell] === GRID_BLANK_VALUE && (this.candidatesFor(cell) & bit) !== NO_CANDIDATES) {
                this.assign(cell, bit);

                return true;
            }
        }

        return false;
    }
}
/* oxlint-enable no-bitwise */
