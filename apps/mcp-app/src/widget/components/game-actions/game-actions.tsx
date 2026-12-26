import { useFieldSnapshot } from '@suuudokuuu/field-core/react';

import { isDefined } from '@rnw-community/shared';

import { WidgetIconEnum } from '../../enums/widget-icon.enum.ts';
import { ActionButton } from '../action-button/action-button.tsx';

import type { FieldEngine } from '@suuudokuuu/field-core';
import type { MouseEventHandler } from 'react';

interface Props {
    readonly engine: FieldEngine;
    readonly canErase: boolean;
    readonly onErase: () => void;
    readonly onHint: MouseEventHandler<HTMLButtonElement>;
    readonly onRedo: MouseEventHandler<HTMLButtonElement>;
    readonly onUndo: () => void;
}

export const GameActions = ({ engine, canErase, onErase, onHint, onRedo, onUndo }: Props) => {
    const { canRedo, canUndo, inputMode, stepScript } = useFieldSnapshot(engine);
    const isNotesMode = inputMode === 'candidate';
    const isHint = isDefined(stepScript);
    const isUndoDisabled = isHint || !canUndo;
    const isRedoDisabled = isHint || !canRedo;
    const isEraseDisabled = isHint || !canErase;

    const handleNotes = () => engine.toggleInputMode();

    return (
        <div aria-label="Game tools" className="game-actions" role="toolbar">
            <ActionButton description="Undo (Z)" icon={WidgetIconEnum.UNDO} isDisabled={isUndoDisabled} label="Undo" onClick={onUndo} />
            <ActionButton
                description="Redo (Shift+Z)"
                icon={WidgetIconEnum.REDO}
                isDisabled={isRedoDisabled}
                label="Redo"
                onClick={onRedo}
            />
            <ActionButton
                description="Erase the entry or notes in the selected cell (Backspace)"
                icon={WidgetIconEnum.ERASE}
                isDisabled={isEraseDisabled}
                label="Erase"
                onClick={onErase}
            />
            <ActionButton
                description="Notes mode (N)"
                icon={WidgetIconEnum.NOTES}
                isDisabled={isHint}
                isPressed={isNotesMode}
                label="Notes"
                onClick={handleNotes}
            />
            <ActionButton description="Show a hint (H)" icon={WidgetIconEnum.HINT} isDisabled={isHint} label="Hint" onClick={onHint} />
        </div>
    );
};
