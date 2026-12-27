import { isDefined } from '@rnw-community/shared';

import { WidgetIconEnum } from '../enum/widget-icon.enum.ts';
import { formatDuration } from '../util/format-duration.util.ts';

import { WidgetIcon } from './widget-icon.component.tsx';

import type { WidgetPuzzleInterface } from '../interface/widget-puzzle.interface.ts';
import type { ReactNode } from 'react';

const dailyDateFormat = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });

const formatDailyDate = (date: string): string => dailyDateFormat.format(new Date(`${date}T00:00:00Z`));

interface Props {
    readonly puzzle: Pick<WidgetPuzzleInterface, 'date' | 'difficulty'>;
    readonly elapsedSeconds: number;
    readonly mistakes: number;
    readonly isSolved: boolean;
    readonly children?: ReactNode;
}

export const GameHeader = ({ children, elapsedSeconds, mistakes, isSolved, puzzle: { date, difficulty } }: Props) => {
    const duration = formatDuration(elapsedSeconds);
    const dailyLabel = isDefined(date) ? `Daily · ${formatDailyDate(date)}` : null;
    const mistakesLabel = mistakes === 1 ? '1 mistake' : `${mistakes} mistakes`;
    const hasMistakes = mistakes > 0;

    return (
        <header className="game-header">
            <span className="game-header__chip" data-difficulty={difficulty}>
                {isDefined(dailyLabel) ? (
                    <>
                        <span className="visually-hidden">
                            {dailyLabel}, {difficulty} difficulty
                        </span>
                        <span aria-hidden="true">{dailyLabel}</span>
                        {!isSolved && (
                            <span aria-hidden="true" className="game-header__daily-difficulty">
                                · {difficulty}
                            </span>
                        )}
                    </>
                ) : (
                    difficulty
                )}
            </span>
            <div className="game-header__cluster">
                {!isSolved && (
                    <div className="game-header__stats">
                        <span
                            aria-hidden={!hasMistakes}
                            aria-label={mistakesLabel}
                            className="game-header__stat game-header__stat--alert"
                            data-visible={hasMistakes}
                            role="status"
                        >
                            <WidgetIcon icon={WidgetIconEnum.MISTAKE} />
                            <span aria-hidden="true" className="game-header__mistake-count">
                                {mistakes}
                            </span>
                            <span aria-hidden="true" className="game-header__mistake-label">
                                {mistakesLabel}
                            </span>
                        </span>
                        <span aria-label={`Time ${duration}`} className="game-header__stat" role="timer">
                            <WidgetIcon icon={WidgetIconEnum.TIMER} />
                            <span aria-hidden="true">{duration}</span>
                        </span>
                    </div>
                )}
                {children}
            </div>
        </header>
    );
};
