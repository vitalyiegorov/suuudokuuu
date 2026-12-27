import { defaultSudokuConfig } from '@suuudokuuu/generator';

import type { CellInterface } from '@suuudokuuu/generator';

const { fieldGroupHeight, fieldGroupWidth, fieldSize } = defaultSudokuConfig;

const isLastInGroup = (position: number, groupSize: number): boolean =>
    position >= 0 && position < fieldSize - 1 && (position + 1) % groupSize === 0;

export const gameGetCellGap = (cell: Pick<CellInterface, 'x' | 'y'>, cellMargin: number) => ({
    marginBottom: isLastInGroup(cell.y, fieldGroupHeight) ? cellMargin : 0,
    marginRight: isLastInGroup(cell.x, fieldGroupWidth) ? cellMargin : 0
});
