import { use } from 'react';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AvailableValuesItem } from '../../../../game/components/available-values-item/available-values-item';
import { CandidateInputItem } from '../../../../game/components/candidate-input-item/candidate-input-item';
import { DigitButtonExhaustedProgressConstant } from '../../../../game/constant/digit-button-exhausted-progress.constant';
import { GameNumpadDigitsConstant } from '../../../../game/constant/game-numpad-digits.constant';
import { HiddenFromAccessibilityPropsConstant } from '../../../../game/constant/hidden-from-accessibility-props.constant';
import { GameContext } from '../../../../game/context/game.context';
import { useGameSnapshot } from '../../../../game/hooks/use-game-snapshot.hook';
import { gameGetRemainingDigitCounts } from '../../../../game/utils/game-get-remaining-digit-counts.util';
import { useSettings } from '../../../../settings/query/use-settings.query';

import { GameNumpadStyles as styles } from './game-numpad.styles';

import type { AvailableValuesItemRef } from '../../../../game/components/available-values-item/available-values-item';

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
                        selectedCell={selectedCell}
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
