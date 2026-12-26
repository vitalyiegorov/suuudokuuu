'use client';

import { isDefined } from '@rnw-community/shared';

import { buildFieldCellView } from '../util/build-field-cell-view.util.ts';

import { FieldCell } from './field-cell.component.tsx';

import type { FieldBoardLabelsInterface } from '../interface/field-board-labels.interface.ts';
import type { FieldCellViewContextInterface } from '../interface/field-cell-view-context.interface.ts';
import type { FieldCellType } from '../type/field-cell.type.ts';
import type { FieldEngine, FieldSnapshotInterface } from '@suuudokuuu/field-core';
import type { Ref } from 'react';

const FIRST_CELL_KEY = '0-0';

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
