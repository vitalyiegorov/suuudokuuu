import { TECHNIQUE_NAMES } from '@suuudokuuu/techniques';
import { useLayoutEffect, useRef } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { WidgetIconEnum } from '../../enums/widget-icon.enum.ts';
import { HintNavigation } from '../hint-navigation/hint-navigation.tsx';
import { WidgetIcon } from '../widget-icon/widget-icon.tsx';

import type { HintPageInterface } from '../../interfaces/hint-page.interface.ts';
import type { StepScriptInterface } from '@suuudokuuu/field-core';
import type { MouseEventHandler } from 'react';

const compactHintMaxFontSize = 16;
const wrapCopy = (text: string) =>
    text
        .replaceAll(/\b(row|column|box) (?=[1-9])/gu, '$1\u00A0')
        .replace(/^(\S{1,2}) (\S+)\u00A0/u, '$1\u00A0$2 ')
        .replace(/^(\S{1,2}) /u, '$1\u00A0')
        .replace(/ (?=\S+$)/u, '\u00A0');

const scrollToEvidence = (column: HTMLElement, panel: HTMLElement, targetRow: number | undefined) => {
    if (column.clientHeight === 0) {
        return;
    }

    const { bottom, top } = column.getBoundingClientRect();
    const panelHeight = panel.getBoundingClientRect().height;
    const currentScroll = column.scrollTop;
    const maxScroll = column.scrollHeight - column.clientHeight;
    if (getComputedStyle(panel).position !== 'sticky' || maxScroll === 0) {
        column.scrollTop = maxScroll;

        return;
    }

    const rows = [...column.querySelectorAll('.field-board__row')];
    const rowBounds = rows.map(row => row.getBoundingClientRect());
    const target = isDefined(targetRow) ? rowBounds.at(targetRow) : null;
    const columnStyle = getComputedStyle(column);
    const evidenceBottom = bottom - panelHeight - parseFloat(columnStyle.rowGap);
    const cueHeight = parseFloat(columnStyle.getPropertyValue('--scroll-cue-height'));
    const pattern = [...column.querySelectorAll('.field-cell[data-pattern="true"]')];
    const struck = [...column.querySelectorAll('.field-cell:has([data-eliminated="true"])')];
    const witnesses = (pattern.length > 0 ? pattern : struck).map(cell => cell.getBoundingClientRect());
    const candidates = [
        0,
        maxScroll,
        ...rowBounds.flatMap(row => [
            Math.ceil(currentScroll + row.bottom - evidenceBottom),
            Math.floor(currentScroll + row.top - top - cueHeight)
        ])
    ].filter(scroll => scroll >= 0 && scroll <= maxScroll);
    const windows = candidates.map(scroll => {
        const viewportTop = top + scroll - currentScroll + (scroll > 0 ? cueHeight : 0);
        const viewportBottom = evidenceBottom + scroll - currentScroll;
        const isVisible = (bounds: DOMRect) => bounds.top >= viewportTop - 0.5 && bounds.bottom <= viewportBottom + 0.5;
        const visibleRows = rowBounds.filter(isVisible).length;
        const witnessDistance = Math.min(
            ...witnesses.filter(isVisible).map(witness => Math.abs(witness.top - (target?.top ?? witness.top)))
        );

        return { scroll, targetVisible: isDefined(target) && isVisible(target), visibleRows, witnessDistance };
    });
    windows.sort(
        (left, right) =>
            Number(right.targetVisible) - Number(left.targetVisible) ||
            Number(Number.isFinite(right.witnessDistance)) - Number(Number.isFinite(left.witnessDistance)) ||
            Number(right.visibleRows >= 3) - Number(left.visibleRows >= 3) ||
            left.witnessDistance - right.witnessDistance ||
            right.visibleRows - left.visibleRows ||
            left.scroll - right.scroll
    );

    const [bestWindow] = windows;

    if (isDefined(bestWindow)) {
        column.scrollTop = bestWindow.scroll;
    }
};

interface Props {
    readonly stepScript: StepScriptInterface | null;
    readonly pages: readonly HintPageInterface[];
    readonly pageIndex: number;
    readonly onBack: () => void;
    readonly onPrimary: MouseEventHandler<HTMLButtonElement>;
    readonly onClose: () => void;
}

export const HintPanel = ({ stepScript, pages, pageIndex, onBack, onPrimary, onClose }: Props) => {
    const bodyRef = useRef<HTMLDivElement>(null);
    const page = pages.at(pageIndex);
    const pageNumber = pageIndex + 1;
    const techniqueName = isDefined(stepScript) ? TECHNIQUE_NAMES[stepScript.technique] : '';
    const pageLabel = `${techniqueName}, step ${pageNumber} of ${pages.length}`;
    const announcement = isDefined(page) ? `${pageLabel}. ${page.announcement}` : '';
    const placement = stepScript?.placement;
    const targetRow = placement?.cell.y;

    useLayoutEffect(() => {
        const body = bodyRef.current;
        const panel = body?.closest<HTMLElement>('.hint-panel');
        const column = panel?.closest<HTMLElement>('.game__playfield');
        if (!isDefined(body) || !isDefined(panel) || !isDefined(column)) {
            return emptyFn;
        }

        const layout = () => {
            panel.toggleAttribute('data-large-copy', parseFloat(getComputedStyle(body).fontSize) > compactHintMaxFontSize);
            scrollToEvidence(column, panel, targetRow);
        };
        layout();
        const observer = new ResizeObserver(layout);
        observer.observe(panel);
        observer.observe(column);

        return () => observer.disconnect();
    }, [stepScript, pageIndex, targetRow]);

    return (
        <>
            <p aria-atomic="true" aria-live="polite" className="visually-hidden" id="hint-text">
                {announcement}
            </p>
            {isDefined(stepScript) && isDefined(page) && (
                <section aria-label={pageLabel} className="hint-panel">
                    <p className="hint-panel__caption">{techniqueName}</p>
                    <button
                        aria-label="Close hint"
                        className="icon-button hint-panel__close"
                        onClick={onClose}
                        title="Close hint (Esc)"
                        type="button"
                    >
                        <WidgetIcon icon={WidgetIconEnum.CLOSE} />
                    </button>
                    <div className="hint-panel__body" ref={bodyRef}>
                        {pages.map(({ text }, index) => {
                            const hasPreviousPage = index > 0;
                            const isHidden = index !== pageIndex;

                            return (
                                <p aria-hidden={isHidden} className="hint-panel__text" data-has-back={hasPreviousPage} key={index}>
                                    <strong className="hint-panel__lead">{techniqueName} · </strong>
                                    {wrapCopy(text)}
                                </p>
                            );
                        })}
                        <HintNavigation
                            placementValue={placement?.value}
                            isFirstPage={pageIndex === 0}
                            isLastPage={pageNumber === pages.length}
                            onBack={onBack}
                            onPrimary={onPrimary}
                        />
                    </div>
                </section>
            )}
        </>
    );
};
