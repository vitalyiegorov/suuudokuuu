import { isDefined } from '@rnw-community/shared';

import { WidgetIconEnum } from '../enum/widget-icon.enum.ts';
import { useShareMessage } from '../hook/use-share-message.hook.ts';
import { formatDuration } from '../util/format-duration.util.ts';

import { WidgetIcon } from './widget-icon.component.tsx';

import type { WidgetPuzzleInterface } from '../interface/widget-puzzle.interface.ts';
import type { App } from '@modelcontextprotocol/ext-apps';
import type { MouseEvent } from 'react';

interface Props {
    readonly app: App;
    readonly puzzle: Pick<WidgetPuzzleInterface, 'date' | 'difficulty' | 'rating'>;
    readonly elapsedSeconds: number;
    readonly mistakes: number;
    readonly isPending: boolean;
    readonly onNewPuzzle?: (event: MouseEvent<HTMLButtonElement>) => void;
}

export const SolvedPanel = ({ app, elapsedSeconds, isPending, mistakes, onNewPuzzle, puzzle: { date, difficulty, rating } }: Props) => {
    const duration = formatDuration(elapsedSeconds);
    const mistakesText = mistakes === 0 ? 'no mistakes' : `${mistakes} ${mistakes === 1 ? 'mistake' : 'mistakes'}`;
    const puzzleName = isDefined(date) ? `the ${date} daily ${difficulty} Sudoku` : `a ${difficulty} Sudoku`;
    const canShare = isDefined(app.getHostCapabilities()?.message);
    const { handleShare, hasShareFailed, isShared, isSharing } = useShareMessage(
        app,
        `I solved ${puzzleName} on Suuudokuuu in ${duration} with ${mistakesText}.`
    );
    const shareLabel = isShared ? 'Shared' : 'Share result';
    const isShareDisabled = isSharing || isShared;

    return (
        <section aria-labelledby="solved-title" className="solved-panel" tabIndex={-1}>
            <div className="solved-panel__content">
                <div className="solved-panel__summary" role="status">
                    <h2 className="solved-panel__title" id="solved-title">
                        Solved in{' '}
                        <span className="solved-panel__duration">
                            {duration}
                            <span aria-hidden="true" className="solved-panel__badge">
                                <WidgetIcon icon={WidgetIconEnum.CHECK} />
                            </span>
                        </span>
                    </h2>
                    <p className="solved-panel__meta">
                        <span>Rated {rating.toFixed(1)}</span> · <span>{mistakesText}</span>
                    </p>
                </div>
                <div className="solved-panel__actions">
                    {isDefined(onNewPuzzle) && (
                        <button className="pill-button pill-button--primary" disabled={isPending} onClick={onNewPuzzle} type="button">
                            New puzzle
                        </button>
                    )}
                    {canShare && (
                        <button className="pill-button solved-panel__share" disabled={isShareDisabled} onClick={handleShare} type="button">
                            <WidgetIcon icon={WidgetIconEnum.SHARE} />
                            {shareLabel}
                        </button>
                    )}
                </div>
            </div>
            <p aria-live="polite" className="solved-panel__share-error">
                {hasShareFailed && 'Couldn’t share. Try again.'}
            </p>
        </section>
    );
};
