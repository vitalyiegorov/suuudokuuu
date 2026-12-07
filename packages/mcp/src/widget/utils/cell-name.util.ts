import type { CellInterface } from '@suuudokuuu/generator';

export const cellName = ({ x, y }: CellInterface): string => `row ${y + 1} column ${x + 1}`;
