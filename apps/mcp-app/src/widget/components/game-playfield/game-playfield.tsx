import { useLayoutEffect, useRef } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { WidgetIconEnum } from '../../enums/widget-icon.enum.ts';
import { WidgetIcon } from '../widget-icon/widget-icon.tsx';

import type { ReactNode, UIEvent } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly hintPageIndex: number;
    readonly layoutState: string;
}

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

export const GamePlayfield = ({ children, hintPageIndex, layoutState }: Props) => {
    const playfieldRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const playfield = playfieldRef.current;
        if (!isDefined(playfield)) {
            return emptyFn;
        }

        const observer = new ResizeObserver(() => syncBoardClip(playfield));
        observer.observe(playfield);
        const hint = playfield.querySelector('.hint-panel');
        if (isDefined(hint)) {
            observer.observe(hint);
        }
        syncBoardClip(playfield);

        return () => observer.disconnect();
    }, [layoutState, hintPageIndex]);

    return (
        <>
            <div className="game__playfield" onScroll={handlePlayfieldScroll} ref={playfieldRef}>
                {children}
            </div>
            <div aria-hidden="true" className="game__scroll-cue">
                <WidgetIcon icon={WidgetIconEnum.BACK} />
            </div>
        </>
    );
};
