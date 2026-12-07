'use client';

import { isDefined } from '@rnw-community/shared';

import { FIRST_CELL_KEY } from '../../constants/field-grid.constant';
import { buildFieldCellView } from '../../utils/build-field-cell-view.util';
import { FieldCell } from '../field-cell/field-cell';

import type { FieldBoardLabelsInterface } from '../../interfaces/field-board-labels.interface';
import type { FieldCellViewContextInterface } from '../../interfaces/field-cell-view-context.interface';
import type { FieldCellType } from '../../types/field-cell.type';
import type { FieldEngine, FieldSnapshotInterface } from '@suuudokuuu/field-core';
import type { Ref } from 'react';

interface Props {
    readonly row: FieldSnapshotInterface['field'][number];
    readonly engine: FieldEngine;
    readonly labels: FieldBoardLabelsInterface;
    readonly context: FieldCellViewContextInterface;
    readonly selectedCellRef: Ref<HTMLButtonElement>;
    readonly onSelect: (cell: FieldCellType) => void;
}

export const FieldBoardRow = ({ row, engine, labels, context, selectedCellRef, onSelect }: Props) => (
    <div className="field-board__row" role="row">
        {row.map(cell => {
            const view = buildFieldCellView(cell, engine.getCellCandidates(cell), context);
            const cellRef = view.isSelected ? selectedCellRef : null;
            const isFocusable = view.isSelected || (!isDefined(context.selectedCell) && view.key === FIRST_CELL_KEY);

            return (
                <FieldCell
                    isFocusable={isFocusable}
                    key={view.key}
                    label={labels.cell(cell, view)}
                    onSelect={onSelect}
                    ref={cellRef}
                    view={view}
                />
            );
        })}
    </div>
);
