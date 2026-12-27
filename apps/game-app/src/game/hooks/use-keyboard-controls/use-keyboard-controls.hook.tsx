import { use } from 'react';

import { isDefined } from '@rnw-community/shared';

import { KeyboardInput } from '../../components/keyboard-input/keyboard-input.tsx';
import { GameContext } from '../../context/game.context.tsx';
import { gameToggleInputMode } from '../../utils/game-toggle-input-mode.util.ts';

import { keyboardKeyToAction } from './utils/keyboard-key-to-action.util.ts';

import type { OnEventFn } from '@rnw-community/shared';
import type { CellInterface } from '@suuudokuuu/generator';
import type { NativeSyntheticEvent } from 'react-native';

export const useKeyboardControls = (
    onSelectCell: OnEventFn<CellInterface | undefined>,
    onSelectValue: OnEventFn<number>,
    onExit: OnEventFn<void>
) => {
    const { engine } = use(GameContext);
    const handleKeyPress = (event: NativeSyntheticEvent<{ readonly key: string }>) => {
        const action = keyboardKeyToAction(event.nativeEvent.key, engine.Sudoku, engine.getSnapshot().selectedCell);

        if (isDefined(engine.getSnapshot().stepScript)) {
            if (action.type === 'exit') {
                engine.stopStepScript();
            }

            return;
        }

        if (action.type === 'select-cell') {
            onSelectCell(action.cell);
        } else if (action.type === 'toggle-input-mode') {
            gameToggleInputMode(engine);
        } else if (action.type === 'exit') {
            onExit();
        } else if (action.type === 'select-value') {
            onSelectValue(action.value);
        }
    };

    return <KeyboardInput onKeyPress={handleKeyPress} />;
};
