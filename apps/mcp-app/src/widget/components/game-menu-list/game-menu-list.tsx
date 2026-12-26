import { DifficultyEnum } from '@suuudokuuu/generator';
import * as Effect from 'effect/Effect';

import { isDefined } from '@rnw-community/shared';

import { WidgetIconEnum } from '../../enums/widget-icon.enum.ts';
import { HostRequestError } from '../../errors/host-request.error.ts';
import { WidgetIcon } from '../widget-icon/widget-icon.tsx';

import type { WidgetPuzzleInterface } from '../../interfaces/widget-puzzle.interface.ts';
import type { App } from '@modelcontextprotocol/ext-apps';
import type { MouseEvent } from 'react';

const difficulties = [DifficultyEnum.Easy, DifficultyEnum.Medium, DifficultyEnum.Hard, DifficultyEnum.Nightmare, DifficultyEnum.Hell];

interface Props {
    readonly app: App;
    readonly puzzle: Pick<WidgetPuzzleInterface, 'date' | 'difficulty' | 'playUrl'>;
    readonly onClose: () => void;
    readonly onNewPuzzle?: (difficulty: DifficultyEnum, focusFirstEditable: boolean) => void;
    readonly onDailyPuzzle?: (focusFirstEditable: boolean) => void;
}

export const GameMenuList = ({
    app,
    onClose,
    onDailyPuzzle,
    onNewPuzzle,
    puzzle: { date, difficulty: currentDifficulty, playUrl }
}: Props) => {
    const isDaily = isDefined(date);
    const menuDifficulties = difficulties.includes(currentDifficulty) ? difficulties : [...difficulties, currentDifficulty];

    const handleDaily = (event: MouseEvent<HTMLButtonElement>) => {
        onClose();
        onDailyPuzzle?.(event.detail === 0);
    };

    const handleOpenLink = (event: MouseEvent<HTMLAnchorElement>) => {
        onClose();
        if (!isDefined(app.getHostCapabilities()?.openLinks)) {
            return;
        }

        event.preventDefault();
        Effect.runFork(
            Effect.tryPromise({ try: () => app.openLink({ url: playUrl }), catch: cause => HostRequestError.make({ cause }) }).pipe(
                Effect.flatMap(result => (result.isError === true ? Effect.fail(result) : Effect.void)),
                Effect.catch(() => Effect.sync(() => void window.open(playUrl, '_blank', 'noopener')))
            )
        );
    };

    return (
        <div aria-label="Game options" className="game-menu__list" role="menu">
            {isDefined(onNewPuzzle) && (
                <>
                    <p aria-hidden="true" className="game-menu__heading">
                        New puzzle
                    </p>
                    {menuDifficulties.map(difficulty => {
                        const handleSelect = (event: MouseEvent<HTMLButtonElement>) => {
                            onClose();
                            onNewPuzzle(difficulty, event.detail === 0);
                        };

                        return (
                            <button
                                aria-label={`New ${difficulty} puzzle`}
                                className="game-menu__item"
                                data-difficulty={difficulty}
                                key={difficulty}
                                onClick={handleSelect}
                                role="menuitem"
                                type="button"
                            >
                                {difficulty}
                            </button>
                        );
                    })}
                    <hr className="game-menu__separator" />
                </>
            )}
            {isDefined(onDailyPuzzle) && (
                <button aria-current={isDaily} className="game-menu__item" onClick={handleDaily} role="menuitem" type="button">
                    <WidgetIcon icon={WidgetIconEnum.CALENDAR} />
                    Daily puzzle
                    {isDaily && <WidgetIcon icon={WidgetIconEnum.CHECK} />}
                </button>
            )}
            <a className="game-menu__item" href={playUrl} onClick={handleOpenLink} rel="noreferrer" role="menuitem" target="_blank">
                <WidgetIcon icon={WidgetIconEnum.EXTERNAL} />
                Open in Suuudokuuu
            </a>
        </div>
    );
};
