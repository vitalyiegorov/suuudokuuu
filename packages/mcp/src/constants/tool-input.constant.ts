import * as Schema from 'effect/Schema';

const GRID_TEXT_MAX_LENGTH = 2000;

export const gridText = Schema.String.check(Schema.isMaxLength(GRID_TEXT_MAX_LENGTH));

export const puzzleInput = gridText.annotate({ description: 'Sudoku grid with digits for clues and zeros or dots for blanks.' });

export const playUrlOutput = Schema.String.annotate({ format: 'uri' }).check(
    Schema.makeFilter(value => URL.canParse(value), { expected: 'a valid URL' })
);
