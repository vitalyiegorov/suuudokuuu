import { use } from 'react';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AvailableValuesItem } from '../../../../game/components/available-values-item/available-values-item.tsx';
import { CandidateInputItem } from '../../../../game/components/candidate-input-item/candidate-input-item.tsx';
import { DigitButtonExhaustedProgressConstant } from '../../../../game/constant/digit-button-exhausted-progress.constant.ts';
import { GameNumpadDigitsConstant } from '../../../../game/constant/game-numpad-digits.constant.ts';
import { HiddenFromAccessibilityPropsConstant } from '../../../../game/constant/hidden-from-accessibility-props.constant.ts';
import { GameContext } from '../../../../game/context/game.context.tsx';
import { useGameSnapshot } from '../../../../game/hooks/use-game-snapshot.hook.ts';
import { gameGetRemainingDigitCounts } from '../../../../game/utils/game-get-remaining-digit-counts.util.ts';
import { useSettings } from '../../../../settings/query/use-settings.query.ts';

import { GameNumpadStyles as styles } from './game-numpad.styles.ts';

import type { AvailableValuesItemRef } from '../../../../game/components/available-values-item/available-values-item.tsx';

interface Props {
    readonly availableValuesRefsHandler: (value: number) => (ref: AvailableValuesItemRef | null) => void;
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
