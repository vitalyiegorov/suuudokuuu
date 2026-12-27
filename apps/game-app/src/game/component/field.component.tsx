import { useLingui } from '@lingui/react/macro';
import { getCellKey } from '@suuudokuuu/field-core';
import { defaultSudokuConfig, isEmptyScoredCells } from '@suuudokuuu/generator';
import { type Ref, createRef, use, useImperativeHandle, useState } from 'react';
import { View } from 'react-native';

import { GameContext } from '../context/game.context.ts';
import { FieldStyles as styles } from '../style/field.style.ts';

import { BoardLines } from './board-lines.component.tsx';
import { FieldCell } from './field-cell.component.tsx';
import { FieldWitnessOverlay } from './field-witness-overlay.component.tsx';

import type { FieldCellRefInterface } from '../interface/field-cell-ref.interface.ts';
import type { FieldRefInterface } from '../interface/field-ref.interface.ts';
import type { CellInterface, ScoredCellsInterface, Sudoku } from '@suuudokuuu/generator';

const gameGetCellKeysToAnimate = (sudoku: Sudoku, scored: ScoredCellsInterface) => {
    const newAnimatedCells = new Set<string>();

    sudoku.Field.forEach(row => {
        row.forEach(cell => {
            if (sudoku.isScoredCell(cell, scored)) {
                newAnimatedCells.add(getCellKey(cell));
            }
        });
    });

    return newAnimatedCells;
};

interface Props {
    readonly cellSize: number;
    readonly cellMargin: number;
    readonly onSelect: (cell?: CellInterface) => void;
    readonly ref: Ref<FieldRefInterface>;
}

const createCellRows = () =>
    Array.from({ length: defaultSudokuConfig.fieldSize }, (_row, y) =>
        Array.from({ length: defaultSudokuConfig.fieldSize }, (_cell, x) => ({
            position: { x, y },
            cellRef: createRef<FieldCellRefInterface>()
        }))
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
