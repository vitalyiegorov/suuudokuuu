import { useLayoutEffect, useRef } from 'react';

import { isDefined } from '@rnw-community/shared';

import type { FieldSnapshotInterface } from '@suuudokuuu/field-core';

export const useGameFocus = (isWon: boolean, stepScript: FieldSnapshotInterface['stepScript']) => {
    const hintReturnFocusRef = useRef<HTMLElement | null>(null);
    const hintFocusVisibleRef = useRef(false);
    const shouldFocusResultRef = useRef(false);
    const wasWonRef = useRef(isWon);

    useLayoutEffect(() => {
        const justWon = isWon && !wasWonRef.current;
        wasWonRef.current = isWon;
        if (justWon) {
            hintReturnFocusRef.current = null;
            const result = document.querySelector<HTMLElement>('.solved-panel');
            const column = result?.closest<HTMLElement>('.game__playfield');
            if (isDefined(column) && isDefined(result) && column.clientHeight > 0) {
                column.scrollTop += result.getBoundingClientRect().bottom - column.getBoundingClientRect().bottom;
            }
            if (shouldFocusResultRef.current) {
                result?.querySelector<HTMLElement>('.pill-button--primary')?.focus({
                    preventScroll: true,
                    focusVisible: true
                });
            }
        } else if (isDefined(stepScript)) {
            document
                .querySelector<HTMLElement>('.hint-panel__primary')
                ?.focus({ preventScroll: true, focusVisible: hintFocusVisibleRef.current });
        } else if (isDefined(hintReturnFocusRef.current)) {
            hintReturnFocusRef.current.focus({ preventScroll: true });
            hintReturnFocusRef.current = null;
        }
    }, [isWon, stepScript]);

    return { hintFocusVisibleRef, hintReturnFocusRef, shouldFocusResultRef };
};
