import { z } from 'zod';

const GRID_TEXT_MAX_LENGTH = 2000;

export const gridText = z.string().max(GRID_TEXT_MAX_LENGTH);

export const puzzleInput = gridText.describe('Sudoku grid with digits for clues and zeros or dots for blanks.');
