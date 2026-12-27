import { gridTextSchema } from './grid-text.schema.ts';

export const puzzleInputSchema = gridTextSchema.annotate({
    description: 'Sudoku grid with digits for clues and zeros or dots for blanks.'
});
