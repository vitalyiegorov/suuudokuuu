import { useEffect, useRef, useState } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { WidgetIconEnum } from '../../enums/widget-icon.enum';
import { GameMenuList } from '../game-menu-list/game-menu-list';
import { WidgetIcon } from '../widget-icon/widget-icon';

import type { WidgetPuzzleInterface } from '../../interfaces/widget-puzzle.interface';
import type { App } from '@modelcontextprotocol/ext-apps';
import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { FocusEvent, KeyboardEvent } from 'react';

const menuItemSelector = '[role="menuitem"]';
const focusSteps: Readonly<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };

interface Props {
    readonly app: App;
    readonly puzzle: Pick<WidgetPuzzleInterface, 'date' | 'difficulty' | 'playUrl'>;
    readonly isPending: boolean;
    readonly onNewPuzzle?: (difficulty: DifficultyEnum, focusFirstEditable: boolean) => void;
    readonly onDailyPuzzle?: (focusFirstEditable: boolean) => void;
}

export const GameMenu = ({ app, isPending, onDailyPuzzle, onNewPuzzle, puzzle }: Props) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const buttonLabel = isPending ? 'Loading a new puzzle' : 'More options';

    useEffect(() => {
        if (!isOpen) {
            return emptyFn;
        }

        menuRef.current?.querySelector<HTMLElement>(menuItemSelector)?.focus();
        const handlePointerDown = (event: PointerEvent) => {
            if (event.target instanceof Node && menuRef.current?.contains(event.target) !== true) {
                setIsOpen(false);
            }
        };
        document.addEventListener('pointerdown', handlePointerDown);

        return () => void document.removeEventListener('pointerdown', handlePointerDown);
    }, [isOpen]);

    const handleToggle = () => void setIsOpen(open => !open);

    const handleClose = () => void setIsOpen(false);

    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
            setIsOpen(false);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>(menuItemSelector) ?? []);
        const focusedIndex = items.findIndex(item => item === document.activeElement);
        const step = focusSteps[event.key];

        if (event.key === 'Escape' && isOpen) {
            event.stopPropagation();
            setIsOpen(false);
            buttonRef.current?.focus();
        } else if (isDefined(step) && isOpen) {
            event.preventDefault();
            const nextIndex = focusedIndex === -1 ? Math.min(step, 0) : (focusedIndex + step) % items.length;
            items.at(nextIndex)?.focus();
        }
    };

    return (
        <div className="game-menu" onBlur={handleBlur} onKeyDown={handleKeyDown} ref={menuRef}>
            <button
                aria-busy={isPending}
                aria-expanded={isOpen}
                aria-haspopup="menu"
                aria-label={buttonLabel}
                className="icon-button"
                data-busy={isPending}
                disabled={isPending}
                onClick={handleToggle}
                ref={buttonRef}
                title={buttonLabel}
                type="button"
            >
                <WidgetIcon icon={WidgetIconEnum.MORE} />
            </button>
            {isOpen && (
                <GameMenuList
                    app={app}
                    onClose={handleClose}
                    puzzle={puzzle}
                    {...(isDefined(onNewPuzzle) && { onNewPuzzle })}
                    {...(isDefined(onDailyPuzzle) && { onDailyPuzzle })}
                />
            )}
        </div>
    );
};
