import { formatCellLabel } from '../../technique/util/format-cell-label.util.ts';
import { ENTRY_GRID } from '../constant/entry-grid.constant.ts';

import type { Ref } from 'react';

interface Props {
    index: number;
    value: string;
    isSelected: boolean;
    isFocusable: boolean;
    onSelect: (index: number) => void;
    ref?: Ref<HTMLButtonElement>;
}

export const SolverEntryCell = ({ index, isFocusable, isSelected, onSelect, ref, value }: Props) => {
    const isBlank = value === ENTRY_GRID.BLANK_CHARACTER;
    const cellLabel = formatCellLabel({ x: index % ENTRY_GRID.SIZE, y: Math.floor(index / ENTRY_GRID.SIZE) });
    const label = isBlank ? `${cellLabel}, empty` : `${cellLabel}, ${value}`;
    const tabIndex = isFocusable ? 0 : -1;
    const content = isBlank ? null : value;

    const handleClick = () => {
        onSelect(index);
    };

    return (
        <button
            aria-label={label}
            aria-selected={isSelected}
            className="solver-entry__cell"
            data-selected={isSelected}
            onClick={handleClick}
            ref={ref}
            role="gridcell"
            tabIndex={tabIndex}
            type="button"
        >
            {content}
        </button>
    );
};
