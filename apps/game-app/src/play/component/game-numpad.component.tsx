import { use } from 'react';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AvailableValuesItem } from '../../game/component/available-values-item.component.tsx';
import { CandidateInputItem } from '../../game/component/candidate-input-item.component.tsx';
import { DigitButtonExhaustedProgressConstant } from '../../game/constant/digit-button-exhausted-progress.constant.ts';
import { GameNumpadDigitsConstant } from '../../game/constant/game-numpad-digits.constant.ts';
import { HiddenFromAccessibilityPropsConstant } from '../../game/constant/hidden-from-accessibility-props.constant.ts';
import { GameContext } from '../../game/context/game.context.ts';
import { useGameSnapshot } from '../../game/hook/use-game-snapshot.hook.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { GameNumpadStyles as styles } from '../style/game-numpad.style.ts';

import type { AvailableValuesItemRefInterface } from '../../game/interface/available-values-item-ref.interface.ts';
import type { FieldInterface } from '@suuudokuuu/generator';

const gameGetRemainingDigitCounts = (field: FieldInterface): Map<number, number> => {
    const placedCounts = new Map<number, number>();

    for (const row of field) {
        for (const cell of row) {
            placedCounts.set(cell.value, (placedCounts.get(cell.value) ?? 0) + 1);
        }
    }

    return new Map(GameNumpadDigitsConstant.map(digit => [digit, GameNumpadDigitsConstant.length - (placedCounts.get(digit) ?? 0)]));
};

interface Props {
    readonly availableValuesRefsHandler: (value: number) => (ref: AvailableValuesItemRefInterface | null) => void;
    readonly onSelectValue: (value: number) => void;
}

export const GameNumpad = ({ availableValuesRefsHandler, onSelectValue }: Props) => {
    const { engine } = use(GameContext);
    const snapshot = useGameSnapshot();
    const { keepExhaustedDigits } = useSettings();

    const sudoku = engine.Sudoku;
    const { inputMode, selectedCell } = snapshot;
    const correctValue = sudoku.getCorrectValue(selectedCell);
    const canPress = sudoku.isBlankCell(selectedCell);
    const numpadDigits = keepExhaustedDigits ? GameNumpadDigitsConstant : sudoku.PossibleValues;
    const remainingDigitCounts = gameGetRemainingDigitCounts(snapshot.field);
    const isNumpadHidden = isDefined(snapshot.stepScript);
    const numpadPointerEvents = isNumpadHidden ? 'none' : 'auto';

    return (
        <View
            pointerEvents={numpadPointerEvents}
            style={styles.numpad(isNumpadHidden)}
            {...(isNumpadHidden && HiddenFromAccessibilityPropsConstant)}
        >
            {numpadDigits.map(value => {
                const isExhausted = !sudoku.PossibleValues.includes(value);
                const valueProgress = isExhausted ? DigitButtonExhaustedProgressConstant : sudoku.getValueProgress(value);
                const remaining = remainingDigitCounts.get(value) ?? 0;

                return inputMode === 'candidate' ? (
                    <CandidateInputItem
                        isExhausted={isExhausted}
                        key={`candidate-value-${value}`}
                        remaining={remaining}
                        value={value}
                        {...(canPress && { onSelect: onSelectValue })}
                    />
                ) : (
                    <AvailableValuesItem
                        isCorrect={value === correctValue}
                        key={`possible-value-${value}`}
                        progress={valueProgress}
                        ref={availableValuesRefsHandler(value)}
                        remaining={remaining}
                        value={value}
                        {...(canPress && { onSelect: onSelectValue })}
                    />
                );
            })}
        </View>
    );
};
