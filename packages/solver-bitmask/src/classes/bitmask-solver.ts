import { GRID_BLANK_VALUE, GRID_CELL_COUNT, GRID_SIZE } from '@suuudokuuu/solver-core';

import { countMaskBits } from '../utils/count-mask-bits.util';
import { bitForDigit } from '../utils/digit-bit.util';

import { BitmaskGridState } from './bitmask-grid-state';

import type { SolverInterface } from '@suuudokuuu/solver-core';

const NO_CANDIDATES = 0;
const MRV_EARLY_BREAK_CANDIDATE_COUNT = 2;
const NO_BLANK_CELL = -1;

export class BitmaskSolver implements SolverInterface {
    private readonly gridState = new BitmaskGridState();
    private readonly solution = new Uint8Array(GRID_CELL_COUNT);
    private solutionFound = false;

    solve(grid: Uint8Array): Uint8Array | null {
        if (!this.initialize(grid)) {
            return null;
        }

        this.search(1);

        return this.solutionFound ? Uint8Array.from(this.solution) : null;
    }

    countSolutions(grid: Uint8Array, limit: number): number {
        if (!this.initialize(grid)) {
            return 0;
        }

        return this.search(limit);
    }

    hasSolutionWithout(grid: Uint8Array, cell: number, digit: number): boolean {
        if (!this.initialize(grid)) {
            return false;
        }

        // oxlint-disable-next-line no-bitwise -- drops the excluded digit from the cell's candidates
        return this.guessAndCount(cell, this.gridState.candidatesFor(cell) & ~bitForDigit(digit), 1) > 0;
    }

    private initialize(grid: Uint8Array): boolean {
        this.gridState.reset();
        this.solutionFound = false;

        for (let cell = 0; cell < GRID_CELL_COUNT; cell += 1) {
            const isGiven = grid[cell] !== GRID_BLANK_VALUE;

            if (isGiven && !this.placeGiven(cell, grid[cell])) {
                return false;
            }
        }

        return true;
    }

    private placeGiven(cell: number, value: number): boolean {
        const bit = bitForDigit(value);
        // oxlint-disable-next-line no-bitwise -- checks whether the given digit's bit is still available before placing it
        const canPlaceGiven = (this.gridState.candidatesFor(cell) & bit) !== NO_CANDIDATES;

        if (canPlaceGiven) {
            this.gridState.place(cell, bit);
        }

        return canPlaceGiven;
    }

    private pickMostConstrainedCell(): number {
        let bestCell = NO_BLANK_CELL;
        let bestCandidateCount = GRID_SIZE + 1;

        for (let cell = 0; cell < GRID_CELL_COUNT; cell += 1) {
            if (this.gridState.valueAt(cell) === GRID_BLANK_VALUE) {
                const candidateCount = countMaskBits(this.gridState.candidatesFor(cell));

                if (candidateCount < bestCandidateCount) {
                    bestCandidateCount = candidateCount;
                    bestCell = cell;

                    if (candidateCount <= MRV_EARLY_BREAK_CANDIDATE_COUNT) {
                        break;
                    }
                }
            }
        }

        return bestCell;
    }

    private guessAndCount(cell: number, candidates: number, limit: number): number {
        let remainingCandidates = candidates;
        let count = 0;

        while (remainingCandidates !== NO_CANDIDATES && count < limit) {
            // oxlint-disable-next-line no-bitwise -- isolates the lowest set candidate bit to try digits in ascending order
            const bit = remainingCandidates & -remainingCandidates;

            this.gridState.place(cell, bit);
            count += this.search(limit - count);
            this.gridState.remove(cell, bit);

            // oxlint-disable-next-line no-bitwise -- clears the just-tried candidate bit before moving to the next one
            remainingCandidates &= ~bit;
        }

        return count;
    }

    private search(limit: number): number {
        const mark = this.gridState.trailLength;

        if (!this.gridState.assignSingles()) {
            this.gridState.undoTo(mark);

            return 0;
        }

        const cell = this.pickMostConstrainedCell();

        if (cell === NO_BLANK_CELL) {
            this.gridState.writeSolutionInto(this.solution);
            this.solutionFound = true;
            this.gridState.undoTo(mark);

            return 1;
        }

        const count = this.guessAndCount(cell, this.gridState.candidatesFor(cell), limit);

        this.gridState.undoTo(mark);

        return count;
    }
}
