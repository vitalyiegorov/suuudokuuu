import { DifficultyEnum } from '@suuudokuuu/generator';

import { isDefined } from '@rnw-community/shared';

import { WidgetStatusEnum } from '../enum/widget-status.enum.ts';
import { usePuzzleLoader } from '../hook/use-puzzle-loader.hook.ts';

import { DisplayModeButton } from './display-mode-button.component.tsx';
import { GameSkeleton } from './game-skeleton.component.tsx';
import { SudokuGame } from './sudoku-game.component.tsx';
import { WidgetMessage } from './widget-message.component.tsx';

import type { WidgetPuzzleInterface } from '../interface/widget-puzzle.interface.ts';
import type { App, McpUiHostContext } from '@modelcontextprotocol/ext-apps';

interface Props {
    readonly app: App;
    readonly status: WidgetStatusEnum;
    readonly hostContext: McpUiHostContext;
    readonly toolPuzzle: WidgetPuzzleInterface | null;
}

export const SudokuWidget = ({ app, hostContext, status, toolPuzzle }: Props) => {
    const { game, hasLoadFailed, isPending, handleLoadPuzzle } = usePuzzleLoader(app, toolPuzzle);
    const canCallTools = isDefined(app.getHostCapabilities()?.serverTools);
    const displayMode = hostContext.displayMode ?? 'inline';
    const canChangeDisplayMode = hostContext.availableDisplayModes?.includes('fullscreen') === true;

    const handleRetry = () => handleLoadPuzzle(game?.puzzle.difficulty ?? DifficultyEnum.Medium);

    const loadError = hasLoadFailed && (
        <p className="widget-error" role="alert">
            Couldn’t load a new puzzle.
        </p>
    );

    if (!isDefined(game)) {
        if (status === WidgetStatusEnum.INVALID || status === WidgetStatusEnum.DISCONNECTED || hasLoadFailed) {
            const isDisconnected = status === WidgetStatusEnum.DISCONNECTED;
            const title = isDisconnected ? 'Connection lost' : 'Puzzle unavailable';
            const description = isDisconnected ? 'The board lost its connection to the chat.' : 'The board couldn’t load this puzzle.';

            return (
                <WidgetMessage description={description} title={title}>
                    {canCallTools && (
                        <button className="pill-button pill-button--primary" disabled={isPending} onClick={handleRetry} type="button">
                            New puzzle
                        </button>
                    )}
                </WidgetMessage>
            );
        }

        return <GameSkeleton canChangeDisplayMode={canChangeDisplayMode} />;
    }

    return (
        <>
            <SudokuGame
                app={app}
                game={game}
                isPending={isPending}
                key={game.key}
                {...(canCallTools && { onLoadPuzzle: handleLoadPuzzle })}
            >
                {canChangeDisplayMode && <DisplayModeButton app={app} displayMode={displayMode} />}
            </SudokuGame>
            {loadError}
        </>
    );
};
