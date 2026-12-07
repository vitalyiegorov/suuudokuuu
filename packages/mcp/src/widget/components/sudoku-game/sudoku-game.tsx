import { FieldEngine } from '@suuudokuuu/field-core';
import { useFieldSnapshot } from '@suuudokuuu/field-core/react';
import { useLayoutEffect, useRef, useState } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { WidgetIconEnum } from '../../enums/widget-icon.enum';
import { useElapsedSeconds } from '../../hooks/use-elapsed-seconds.hook';
import { useGameControls } from '../../hooks/use-game-controls.hook';
import { useGameSync } from '../../hooks/use-game-sync.hook';
import { getHintLesson } from '../../utils/get-hint-lesson.util';
import { GameActions } from '../game-actions/game-actions';
import { GameBoard } from '../game-board/game-board';
import { GameHeader } from '../game-header/game-header';
import { GameKeypad } from '../game-keypad/game-keypad';
import { GameMenu } from '../game-menu/game-menu';
import { HintPanel } from '../hint-panel/hint-panel';
import { SolvedPanel } from '../solved-panel/solved-panel';
import { WidgetIcon } from '../widget-icon/widget-icon';

import type { WidgetGameInterface } from '../../interfaces/widget-game.interface';
import type { WidgetProgressInterface } from '../../interfaces/widget-progress.interface';
import type { App } from '@modelcontextprotocol/ext-apps';
import type { FieldSnapshotInterface } from '@suuudokuuu/field-core';
import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { MouseEvent, ReactNode, UIEvent } from 'react';

const getLayoutState = ({ isWon, stepScript }: Pick<FieldSnapshotInterface, 'isWon' | 'stepScript'>): string => {
    if (isWon) {
        return 'solved';
    }

    return isDefined(stepScript) ? 'hint' : 'play';
};

interface Props {
    readonly app: App;
    readonly game: WidgetGameInterface;
    readonly children: ReactNode;
    readonly isPending: boolean;
    readonly onLoadPuzzle?: (difficulty: DifficultyEnum | null, focusFirstEditable: boolean) => void;
}

const cloneCandidateValues = (candidates: WidgetProgressInterface['candidates']) =>
    Object.fromEntries(Object.entries(candidates).map(([key, values]) => [key, [...values]]));

const createGameEngine = ({ progress, puzzle }: WidgetGameInterface): FieldEngine =>
    new FieldEngine({
        sudokuString: progress?.progress ?? puzzle.puzzle,
        originalPuzzleString: puzzle.puzzle,
        difficulty: puzzle.difficulty,
        ...(isDefined(puzzle.solution) && { solutionString: puzzle.solution }),
        ...(isDefined(progress) && {
            candidates: cloneCandidateValues(progress.candidates),
            eliminatedCandidates: cloneCandidateValues(progress.eliminatedCandidates),
            mistakes: progress.mistakes
        })
    });

const getBoardClip = (board: Element, visibleTop: number, visibleBottom: number) => {
    const bounds = board.getBoundingClientRect();
    const rowBounds = Array.from(board.querySelectorAll('.field-board__row'), row => row.getBoundingClientRect());
    const visibleRows = rowBounds.filter(row => row.top >= visibleTop - 0.1 && row.bottom <= visibleBottom + 0.1);
    const firstRow = visibleRows.at(0);
    const lastRow = visibleRows.at(-1);
    const clipStart = bounds.top >= visibleTop ? 0 : (firstRow?.top ?? bounds.bottom) - bounds.top;
    const clipEnd = bounds.bottom <= visibleBottom ? 0 : bounds.bottom - (lastRow?.bottom ?? bounds.bottom);

    return clipStart > 0 || clipEnd > 0 ? `inset(${clipStart}px 0 ${clipEnd}px)` : 'none';
};

const syncBoardClip = (playfield: HTMLDivElement) => {
    if (playfield.clientHeight === 0) {
        return;
    }

    const board = playfield.querySelector('.game__board');
    if (!isDefined(board)) {
        return;
    }

    const { bottom, top } = playfield.getBoundingClientRect();
    const hint = playfield.querySelector('.hint-panel');
    const boardClipped = playfield.scrollTop > 0;
    const styles = getComputedStyle(playfield);
    const cueHeight = boardClipped ? parseFloat(styles.getPropertyValue('--scroll-cue-height')) : 0;
    const visibleBottom = isDefined(hint) ? Math.min(bottom, hint.getBoundingClientRect().top - parseFloat(styles.rowGap)) : bottom;

    playfield.dataset['boardClipped'] = String(boardClipped);
    playfield.style.setProperty('--board-clip', getBoardClip(board, top + cueHeight, visibleBottom));
};

const handlePlayfieldScroll = ({ currentTarget }: UIEvent<HTMLDivElement>) => {
    syncBoardClip(currentTarget);
};

const usePlayfieldClip = (layoutState: string, hintPageIndex: number) => {
    const playfieldRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const playfield = playfieldRef.current;
        if (!isDefined(playfield)) {
            return emptyFn;
        }

        const observer = new ResizeObserver(() => void syncBoardClip(playfield));
        observer.observe(playfield);
        const hint = playfield.querySelector('.hint-panel');
        if (isDefined(hint)) {
            observer.observe(hint);
        }
        syncBoardClip(playfield);

        return () => void observer.disconnect();
    }, [layoutState, hintPageIndex]);

    return playfieldRef;
};

export const SudokuGame = ({ app, children, game, isPending, onLoadPuzzle }: Props) => {
    const { focusFirstEditable, progress, puzzle } = game;
    const [engine] = useState(() => createGameEngine(game));
    const snapshot = useFieldSnapshot(engine);
    const elapsedSeconds = useElapsedSeconds(progress?.elapsedSeconds ?? 0, !snapshot.isWon);
    const layoutState = getLayoutState(snapshot);
    const { eliminatedCandidates, stepScript } = snapshot;
    const lesson = getHintLesson(stepScript, engine.Sudoku, eliminatedCandidates);
    const solvedProps = isDefined(onLoadPuzzle)
        ? { onNewPuzzle: (event: MouseEvent<HTMLButtonElement>) => void onLoadPuzzle(puzzle.difficulty, event.detail === 0) }
        : {};
    const menuTools = isDefined(onLoadPuzzle)
        ? {
              onDailyPuzzle: (focusFirstEditable: boolean) => void onLoadPuzzle(null, focusFirstEditable),
              ...(!snapshot.isWon && { onNewPuzzle: onLoadPuzzle })
          }
        : {};
    const { canErase, hintPageIndex, mistakeCell, setHintPageIndex, onApplyHint, onCloseHint, onDigit, onErase, onHint, onRedo, onUndo } =
        useGameControls(engine, snapshot, focusFirstEditable === true);
    const playfieldRef = usePlayfieldClip(layoutState, hintPageIndex);
    const goBack = () => void setHintPageIndex(hintPageIndex - 1);
    const handleHintPrimary = hintPageIndex === lesson.length - 1 ? onApplyHint : () => void setHintPageIndex(hintPageIndex + 1);

    useGameSync(app, puzzle, snapshot, elapsedSeconds);

    const headerActions = (
        <div className="game-header__actions">
            <GameMenu app={app} isPending={isPending} puzzle={puzzle} {...menuTools} />
            {children}
        </div>
    );

    return (
        <div className="game" data-state={layoutState}>
            <GameHeader elapsedSeconds={elapsedSeconds} isSolved={snapshot.isWon} mistakes={snapshot.mistakes} puzzle={puzzle}>
                {headerActions}
            </GameHeader>
            <div className="game__body">
                <div className="game__playfield" onScroll={handlePlayfieldScroll} ref={playfieldRef}>
                    <GameBoard
                        engine={engine}
                        hintPages={lesson}
                        hintPageIndex={hintPageIndex}
                        onDigit={onDigit}
                        originalPuzzle={puzzle.puzzle}
                        {...(isDefined(mistakeCell) && { mistakeCell })}
                    />
                    {snapshot.isWon ? (
                        <SolvedPanel
                            app={app}
                            elapsedSeconds={elapsedSeconds}
                            isPending={isPending}
                            mistakes={snapshot.mistakes}
                            puzzle={puzzle}
                            {...solvedProps}
                        />
                    ) : (
                        <HintPanel
                            stepScript={stepScript}
                            pageIndex={hintPageIndex}
                            pages={lesson}
                            onBack={goBack}
                            onPrimary={handleHintPrimary}
                            onClose={onCloseHint}
                        />
                    )}
                </div>
                <div aria-hidden="true" className="game__scroll-cue">
                    <WidgetIcon icon={WidgetIconEnum.BACK} />
                </div>
                {!snapshot.isWon && (
                    <div className="game__controls">
                        <GameActions
                            canErase={canErase}
                            engine={engine}
                            onErase={onErase}
                            onHint={onHint}
                            onRedo={onRedo}
                            onUndo={onUndo}
                        />
                        <GameKeypad engine={engine} onDigit={onDigit} />
                    </div>
                )}
            </div>
        </div>
    );
};
