import { emptyScoredCells } from '../constant/empty-scored-cells.constant';

import type { ScoredCellsInterface } from '../interface/scored-cells.interface';

export const isEmptyScoredCells = (scoredCells: ScoredCellsInterface): boolean =>
    scoredCells.isWon === emptyScoredCells.isWon &&
    scoredCells.x === emptyScoredCells.x &&
    scoredCells.y === emptyScoredCells.y &&
    scoredCells.group === emptyScoredCells.group &&
    scoredCells.values.length === 0;
