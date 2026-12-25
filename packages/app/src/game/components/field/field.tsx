import { useLingui } from '@lingui/react/macro';
import { getCellKey } from '@suuudokuuu/field-core';
import { defaultSudokuConfig, isEmptyScoredCells } from '@suuudokuuu/generator';
import { type Ref, use, useImperativeHandle, useState } from 'react';
import { View } from 'react-native';

import { GameContext } from '../../context/game.context';
import { gameGetCellKeysToAnimate } from '../../utils/game-get-cell-keys-to-animate.util';
import { gameIncrementCellAnimationGenerations } from '../../utils/game-increment-cell-animation-generations.util';
import { FieldCell } from '../field-cell/field-cell';
import { FieldWitnessOverlay } from '../field-witness-overlay/field-witness-overlay';

import { FieldStyles as styles } from './field.styles';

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

const cellPositionRows = Array.from({ length: defaultSudokuConfig.fieldSize }, (_row, y) =>
    Array.from({ length: defaultSudokuConfig.fieldSize }, (_cell, x) => ({ x, y }))
);

export const Field = ({ cellSize, cellMargin, onSelect, ref }: Props) => {
    const { t } = useLingui();
    const { engine } = use(GameContext);

    const [comboAnimationGenerations, setComboAnimationGenerations] = useState<Record<string, number>>({});
    const [successGenerations, setSuccessGenerations] = useState<Record<string, number>>({});

    useImperativeHandle(ref, () => ({
        triggerAnimation: (scoredCells: ScoredCellsInterface) => {
            if (isEmptyScoredCells(scoredCells)) {
                return;
            }

            const cellKeysToAnimate = gameGetCellKeysToAnimate(engine.Sudoku, scoredCells);

            setComboAnimationGenerations(previousGenerations =>
                gameIncrementCellAnimationGenerations(previousGenerations, cellKeysToAnimate)
            );
        },
        triggerCellSuccess: (cell: CellInterface) => {
            setSuccessGenerations(previousGenerations =>
                gameIncrementCellAnimationGenerations(previousGenerations, new Set([getCellKey(cell)]))
            );
        }
    }));

    const boardAccessibilityLabel = t`Sudoku board, 9 by 9 cells`;

    return (
        <View accessibilityLabel={boardAccessibilityLabel} role="grid" style={styles.wrapper}>
            {cellPositionRows.map((positions, y) => (
                <View key={`row-${y}`} role="row" style={styles.row}>
                    {positions.map(position => {
                        const cellKey = getCellKey(position);

                        return (
                            <FieldCell
                                cellMargin={cellMargin}
                                cellSize={cellSize}
                                comboAnimationGeneration={comboAnimationGenerations[cellKey] ?? 0}
                                key={cellKey}
                                onSelect={onSelect}
                                position={position}
                                successGeneration={successGenerations[cellKey] ?? 0}
                            />
                        );
                    })}
                </View>
            ))}
            <FieldWitnessOverlay cellMargin={cellMargin} cellSize={cellSize} />
        </View>
    );
};
