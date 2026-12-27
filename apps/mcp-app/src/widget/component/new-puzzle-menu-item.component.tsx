import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { MouseEvent } from 'react';

interface Props {
    readonly difficulty: DifficultyEnum;
    readonly onClose: () => void;
    readonly onNewPuzzle: (difficulty: DifficultyEnum, focusFirstEditable: boolean) => void;
}

export const NewPuzzleMenuItem = ({ difficulty, onClose, onNewPuzzle }: Props) => {
    const handleSelect = (event: MouseEvent<HTMLButtonElement>) => {
        onClose();
        onNewPuzzle(difficulty, event.detail === 0);
    };

    return (
        <button
            aria-label={`New ${difficulty} puzzle`}
            className="game-menu__item"
            data-difficulty={difficulty}
            onClick={handleSelect}
            role="menuitem"
            type="button"
        >
            {difficulty}
        </button>
    );
};
