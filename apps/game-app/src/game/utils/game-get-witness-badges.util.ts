import { getCellKey } from '@suuudokuuu/field-core';

import { gameGetCellCenter } from './game-get-cell-center.util.ts';

import type { WitnessBadgeInterface } from '../interface/witness-badge.interface.ts';
import type { ChainCandidateInterface } from '@suuudokuuu/techniques';

const witnessSpreadRatio = 0.22;
const badgeRadiusRatio = 0.24;
const sharedCellBadgeRadiusRatio = 0.13;
const sharedCellSpreadScale = 1.45;

export const gameGetWitnessBadges = (
    candidates: readonly Pick<ChainCandidateInterface, 'cell' | 'value'>[],
    cellSize: number,
    cellMargin: number
): WitnessBadgeInterface[] => {
    const cellKeys = candidates.map(({ cell }) => getCellKey(cell));

    return candidates.map(({ cell, value }, index) => {
        const cellKey = cellKeys[index] ?? '';
        const isSharedCell = cellKeys.indexOf(cellKey) !== cellKeys.lastIndexOf(cellKey);
        const center = gameGetCellCenter(cell, cellSize, cellMargin);
        const spread = cellSize * witnessSpreadRatio * (isSharedCell ? sharedCellSpreadScale : 1);

        return {
            x: center.x + (((value - 1) % 3) - 1) * spread,
            y: center.y + (Math.floor((value - 1) / 3) - 1) * spread,
            radius: cellSize * (isSharedCell ? sharedCellBadgeRadiusRatio : badgeRadiusRatio),
            value
        };
    });
};
