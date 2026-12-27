import { BitmaskSolver } from '@suuudokuuu/solver-bitmask';
import { GRID_BLANK_VALUE, GRID_CELL_COUNT, GRID_SIZE, isCompleteValidGrid } from '@suuudokuuu/solver-core';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { defaultSudokuConfig } from '../constant/default-sudoku-config.constant.ts';
import { DifficultyEnum } from '../enum/difficulty.enum.ts';
import { createEmptyField } from '../util/create-empty-field.util.ts';
import { fieldToGrid } from '../util/field-to-grid.util.ts';
import { getFieldCell } from '../util/get-field-cell.util.ts';

import type { CellInterface } from '../interface/cell.interface.ts';
import type { FieldInterface } from '../interface/field.interface.ts';
import type { SudokuConfigInterface } from '../interface/sudoku-config.interface.ts';

/** HINT: Serialization inspired from https://github.com/robatron/sudoku.js */
export class SerializableSudoku {
    private static readonly emptyStringValue: string = '.';

    protected field: FieldInterface = [];
    protected gameField: FieldInterface = [];
    protected availableValues: Record<number, { count: number; progress: number }> = {};
    protected possibleValues: number[] = [];

    protected readonly emptyField: FieldInterface = [];

    protected config: SudokuConfigInterface;

    constructor(config: SudokuConfigInterface = defaultSudokuConfig) {
        this.config = { ...config, difficultyBlankCells: { ...config.difficultyBlankCells } };
        this.emptyField = createEmptyField(this.config);
    }

    get FullField(): FieldInterface {
        return this.field;
    }

    get Field(): FieldInterface {
        return this.gameField;
    }

    get PossibleValues(): number[] {
        return this.possibleValues;
    }

    get Difficulty(): DifficultyEnum {
        return this.config.difficulty;
    }

    getValueProgress(value: number): number {
        return this.getAvailableValue(value).progress;
    }

    isValueAvailable(cell?: CellInterface): boolean {
        const { fieldSize } = this.config;

        return isDefined(cell) && (this.availableValues[cell.value]?.count ?? fieldSize) < fieldSize;
    }

    toString(): string {
        const convertField = (field: FieldInterface): string =>
            field
                .map(row =>
                    row.map(cell => (cell.value === this.config.blankCellValue ? SerializableSudoku.emptyStringValue : cell.value)).join('')
                )
                .join('');

        return convertField(this.gameField);
    }

    protected calculateAvailableValues(): void {
        const getValueProgress = (count: number): number => (count / this.config.fieldSize) * 100;

        this.availableValues = Object.fromEntries(
            Array.from({ length: this.config.fieldSize }, (_, index) => [index + 1, { count: 0, progress: 0 }])
        );

        // TODO: Can we optimize and not recalculate full object every time?
        for (const row of this.gameField) {
            for (const { value } of row) {
                if (value !== this.config.blankCellValue) {
                    const available = this.getAvailableValue(value);

                    available.count += 1;
                    available.progress = getValueProgress(available.count);
                }
            }
        }

        this.possibleValues = Object.entries(this.availableValues)
            .filter(([, { count }]) => count < this.config.fieldSize)
            .map(([value]) => Number(value));
    }

    private getAvailableValue(value: number): { count: number; progress: number } {
        const available = this.availableValues[value];

        if (!isDefined(available)) {
            throw new RangeError(`${value} is not a digit of this field`);
        }

        return available;
    }

    static convertFieldFromString(fieldString: string, config: SudokuConfigInterface): [field: FieldInterface, difficulty: DifficultyEnum] {
        let blankCellCount = 0;

        const field = createEmptyField(config);
        for (const [index, stringValue] of fieldString.split('').entries()) {
            const cell = getFieldCell(field, { x: index % config.fieldSize, y: Math.floor(index / config.fieldSize) });

            cell.value = stringValue === SerializableSudoku.emptyStringValue ? config.blankCellValue : parseInt(stringValue, 10);

            if (cell.value === config.blankCellValue) {
                blankCellCount += 1;
            }
        }

        let foundDifficulty = DifficultyEnum.Newbie;
        for (const difficulty of Object.values(DifficultyEnum)) {
            if (config.difficultyBlankCells[difficulty] >= blankCellCount) {
                foundDifficulty = difficulty;
                break;
            }
        }

        return [field, foundDifficulty] as const;
    }

    static fromStrings<T extends SerializableSudoku>(
        this: new (config?: SudokuConfigInterface) => T,
        config: SudokuConfigInterface = defaultSudokuConfig,
        ...fieldStrings: string[]
    ): T {
        return SerializableSudoku.populateFromString(new this(config), fieldStrings.join(''), config);
    }

    static fromString<T extends SerializableSudoku>(
        this: new (config?: SudokuConfigInterface) => T,
        fieldString: string,
        config: SudokuConfigInterface = defaultSudokuConfig
    ): T {
        return SerializableSudoku.populateFromString(new this(config), fieldString, config);
    }

    static fromPuzzleAndSolution<T extends SerializableSudoku>(
        this: new (config?: SudokuConfigInterface) => T,
        puzzleString: string,
        solutionString: string
    ): T {
        const solvedGrid = Uint8Array.from(solutionString, Number);
        const isMatchingSolution =
            puzzleString.length === GRID_CELL_COUNT &&
            isCompleteValidGrid(solvedGrid) &&
            Array.from(puzzleString).every(
                (value, index) => value === SerializableSudoku.emptyStringValue || value === solutionString[index]
            );

        if (!isMatchingSolution) {
            throw new Error('Invalid string format: Puzzle does not match the supplied solution');
        }

        const [gameField, difficulty] = SerializableSudoku.convertFieldFromString(puzzleString, defaultSudokuConfig);

        return SerializableSudoku.restoreFields(new this({ ...defaultSudokuConfig, difficulty }), gameField, solvedGrid);
    }

    protected static populateFromString<T extends SerializableSudoku>(game: T, fieldString: string, config: SudokuConfigInterface): T {
        if (!isNotEmptyString(fieldString)) {
            throw new Error('Invalid string format: Empty string passed');
        }

        const correctLength = game.config.fieldSize * game.config.fieldSize;
        if (fieldString.length !== correctLength) {
            throw new Error(
                `Invalid string format: String length is wrong for the given configuration(${fieldString.length}/${correctLength})})`
            );
        }

        const [gameField, difficulty] = SerializableSudoku.convertFieldFromString(fieldString, config);
        const solvedGrid = new BitmaskSolver().solve(fieldToGrid(gameField));
        if (!isDefined(solvedGrid)) {
            throw new Error('Invalid string format: No solution found for the given field');
        }

        game.config.difficulty = difficulty;

        return SerializableSudoku.restoreFields(game, gameField, solvedGrid);
    }

    private static restoreFields<T extends SerializableSudoku>(game: T, gameField: FieldInterface, solvedGrid: Uint8Array): T {
        game.field = SerializableSudoku.applySolvedGrid(gameField, solvedGrid);
        game.gameField = gameField;
        game.calculateAvailableValues();

        return game;
    }

    private static applySolvedGrid(field: FieldInterface, grid: Uint8Array): FieldInterface {
        return field.map((row, y) => row.map((cell, x) => ({ ...cell, value: grid[y * GRID_SIZE + x] ?? GRID_BLANK_VALUE })));
    }
}
