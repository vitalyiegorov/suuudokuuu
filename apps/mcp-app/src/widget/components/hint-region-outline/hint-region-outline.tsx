import { HintRegionKindEnum } from '@suuudokuuu/field-core';

import { isDefined } from '@rnw-community/shared';

import type { HintPageInterface } from '../../interfaces/hint-page.interface.ts';
import type { HintRegionInterface } from '@suuudokuuu/field-core';
import type { CellInterface } from '@suuudokuuu/generator';

const BOX_SIZE = 3;
const GRID_SIZE = 9;
type GridAreaType = Readonly<Record<'gridColumn' | 'gridRow', string>>;

const getCellArea = ({ x, y }: Pick<CellInterface, 'x' | 'y'>): GridAreaType => ({ gridColumn: `${x + 1}`, gridRow: `${y + 1}` });

const getRegionArea = ({ cell, kind, number }: HintRegionInterface): GridAreaType => {
    const boxIndex = number - 1;

    if (kind === HintRegionKindEnum.ROW) {
        return { gridRow: `${number}`, gridColumn: `1 / span ${GRID_SIZE}` };
    }
    if (kind === HintRegionKindEnum.COLUMN) {
        return { gridRow: `1 / span ${GRID_SIZE}`, gridColumn: `${number}` };
    }
    if (kind === HintRegionKindEnum.CELL && isDefined(cell)) {
        return getCellArea(cell);
    }

    return {
        gridRow: `${Math.floor(boxIndex / BOX_SIZE) * BOX_SIZE + 1} / span ${BOX_SIZE}`,
        gridColumn: `${(boxIndex % BOX_SIZE) * BOX_SIZE + 1} / span ${BOX_SIZE}`
    };
};

interface Props {
    readonly page: Pick<HintPageInterface, 'previewTarget' | 'region' | 'target'>;
    readonly isActive: boolean;
}

export const HintRegionOutline = ({ isActive, page: { previewTarget, region, target } }: Props) => {
    const ringCell = target ?? previewTarget;

    return (
        <div aria-hidden="true" className="hint-region" data-active={isActive}>
            {isDefined(region) && <span className="hint-region__outline" style={getRegionArea(region)} />}
            {isDefined(ringCell) && (
                <svg
                    className="hint-region__ring"
                    data-preview={isDefined(previewTarget)}
                    style={getCellArea(ringCell)}
                    viewBox="0 0 32 32"
                >
                    <circle cx="16" cy="16" r="15" pathLength="1" />
                </svg>
            )}
        </div>
    );
};
