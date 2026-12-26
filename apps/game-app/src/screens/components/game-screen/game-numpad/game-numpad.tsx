import { use } from 'react';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AvailableValuesItem } from '../../../../game/component/available-values-item.component.tsx';
import { CandidateInputItem } from '../../../../game/component/candidate-input-item.component.tsx';
import { DigitButtonExhaustedProgressConstant } from '../../../../game/constant/digit-button-exhausted-progress.constant.ts';
import { GameNumpadDigitsConstant } from '../../../../game/constant/game-numpad-digits.constant.ts';
import { HiddenFromAccessibilityPropsConstant } from '../../../../game/constant/hidden-from-accessibility-props.constant.ts';
import { GameContext } from '../../../../game/context/game.context.tsx';
import { useGameSnapshot } from '../../../../game/hook/use-game-snapshot.hook.ts';
import { gameGetRemainingDigitCounts } from '../../../../game/util/game-get-remaining-digit-counts.util.ts';
import { useSettings } from '../../../../preference/hook/use-settings.hook.ts';

import { GameNumpadStyles as styles } from './game-numpad.styles.ts';

import type { AvailableValuesItemRefInterface } from '../../../../game/interface/available-values-item-ref.interface.ts';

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
