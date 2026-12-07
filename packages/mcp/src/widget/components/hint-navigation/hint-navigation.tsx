import { useEffect, useRef } from 'react';

import { isDefined } from '@rnw-community/shared';

import { WidgetIconEnum } from '../../enums/widget-icon.enum';
import { WidgetIcon } from '../widget-icon/widget-icon';

import type { MouseEvent, MouseEventHandler } from 'react';

interface Props {
    readonly placementValue: number | undefined;
    readonly isFirstPage: boolean;
    readonly isLastPage: boolean;
    readonly onBack: () => void;
    readonly onPrimary: MouseEventHandler<HTMLButtonElement>;
}

export const HintNavigation = ({ isFirstPage, isLastPage, onBack, onPrimary, placementValue }: Props) => {
    const backFocusVisibleRef = useRef<boolean | null>(null);
    const primaryRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (isFirstPage && isDefined(backFocusVisibleRef.current)) {
            primaryRef.current?.focus({ preventScroll: true, focusVisible: backFocusVisibleRef.current });
            backFocusVisibleRef.current = null;
        }
    }, [isFirstPage]);

    const handleBack = (event: MouseEvent<HTMLButtonElement>) => {
        backFocusVisibleRef.current = event.detail === 0;
        onBack();
    };

    const finalLabel = isDefined(placementValue) ? `Place ${placementValue}` : 'Apply deductions';
    const primaryLabel = isLastPage ? finalLabel : 'Next';
    const visibleLabel = isLastPage && !isDefined(placementValue) ? 'Apply' : primaryLabel;
    const primaryIcon = isLastPage ? WidgetIconEnum.CHECK : WidgetIconEnum.NEXT;

    return (
        <div className="hint-panel__controls">
            {!isFirstPage && (
                <button
                    aria-label="Previous step"
                    className="icon-button hint-panel__back"
                    onClick={handleBack}
                    title="Previous step"
                    type="button"
                >
                    <WidgetIcon icon={WidgetIconEnum.BACK} />
                </button>
            )}
            <button
                aria-label={primaryLabel}
                className="pill-button pill-button--primary hint-panel__primary"
                onClick={onPrimary}
                ref={primaryRef}
                title={primaryLabel}
                type="button"
            >
                <WidgetIcon icon={primaryIcon} />
                <span aria-hidden="true">{visibleLabel}</span>
            </button>
        </div>
    );
};
