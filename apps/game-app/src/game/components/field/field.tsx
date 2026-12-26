import { useLingui } from '@lingui/react/macro';
import { getCellKey } from '@suuudokuuu/field-core';
import { defaultSudokuConfig, isEmptyScoredCells } from '@suuudokuuu/generator';
import { type Ref, createRef, use, useImperativeHandle, useState } from 'react';
import { View } from 'react-native';

import { GameContext } from '../../context/game.context.tsx';
import { gameGetCellKeysToAnimate } from '../../utils/game-get-cell-keys-to-animate.util.ts';
import { BoardLines } from '../board-lines/board-lines.tsx';
import { FieldCell, type FieldCellRef } from '../field-cell/field-cell.tsx';
import { FieldWitnessOverlay } from '../field-witness-overlay/field-witness-overlay.tsx';

import { FieldStyles as styles } from './field.styles.ts';

import type { OnEventFn } from '@rnw-community/shared';
import type { CellInterface, ScoredCellsInterface } from '@suuudokuuu/generator';

export interface FieldRef {
    triggerAnimation: OnEventFn<ScoredCellsInterface>;
    triggerCellSuccess: OnEventFn<CellInterface>;
}

interface Props {
    readonly cellSize: number;
    readonly cellMargin: number;
    readonly onSelect: OnEventFn<CellInterface | undefined>;
    readonly ref: Ref<FieldRef>;
}

const createCellRows = () =>
    Array.from({ length: defaultSudokuConfig.fieldSize }, (_row, y) =>
        Array.from({ length: defaultSudokuConfig.fieldSize }, (_cell, x) => ({ position: { x, y }, cellRef: createRef<FieldCellRef>() }))
    );

export const Field = ({ cellSize, cellMargin, onSelect, ref }: Props) => {
    const { t } = useLingui();
    const { engine } = use(GameContext);

    const [comboAnimationGenerations, setComboAnimationGenerations] = useState<Record<string, number>>({});
    const [cellRows] = useState(createCellRows);

    useImperativeHandle(ref, () => ({
        triggerAnimation: (scoredCells: ScoredCellsInterface) => {
            if (isEmptyScoredCells(scoredCells)) {
                return;
            }

            const cellKeysToAnimate = gameGetCellKeysToAnimate(engine.Sudoku, scoredCells);

            setComboAnimationGenerations(previousGenerations => ({
                ...previousGenerations,
                ...Object.fromEntries(Array.from(cellKeysToAnimate, cellKey => [cellKey, (previousGenerations[cellKey] ?? 0) + 1]))
            }));
        },
        triggerCellSuccess: (cell: CellInterface) => {
            cellRows[cell.y]?.[cell.x]?.cellRef.current?.triggerSuccess();
        }
    }));

    const boardAccessibilityLabel = t`Sudoku board, 9 by 9 cells`;

    return (
        <View accessibilityLabel={boardAccessibilityLabel} role="grid" style={styles.wrapper}>
            {cellRows.map((cells, y) => (
                <View key={`row-${y}`} role="row" style={styles.row}>
                    {cells.map(({ cellRef, position }) => {
                        const cellKey = getCellKey(position);

                        return (
                            <FieldCell
                                cellMargin={cellMargin}
                                cellSize={cellSize}
                                comboAnimationGeneration={comboAnimationGenerations[cellKey] ?? 0}
                                key={cellKey}
                                onSelect={onSelect}
                                position={position}
                                ref={cellRef}
                            />
                        );
                    })}
                </View>
            ))}
            <BoardLines cellMargin={cellMargin} cellSize={cellSize} />
            <FieldWitnessOverlay cellMargin={cellMargin} cellSize={cellSize} />
        </View>
    );
};
