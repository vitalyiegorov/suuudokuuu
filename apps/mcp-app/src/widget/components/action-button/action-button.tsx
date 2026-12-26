import { WidgetIcon } from '../widget-icon/widget-icon.tsx';

import type { WidgetIconEnum } from '../../enums/widget-icon.enum.ts';
import type { MouseEventHandler } from 'react';

interface Props {
    readonly icon: WidgetIconEnum;
    readonly label: string;
    readonly description: string;
    readonly onClick: MouseEventHandler<HTMLButtonElement>;
    readonly isDisabled?: boolean;
    readonly isPressed?: boolean;
}

export const ActionButton = ({ description, icon, isDisabled = false, isPressed, label, onClick }: Props) => (
    <button
        aria-description={description}
        aria-label={label}
        aria-pressed={isPressed}
        className="action-button"
        disabled={isDisabled}
        onClick={onClick}
        title={description}
        type="button"
    >
        <span className="action-button__icon">
            <WidgetIcon icon={icon} />
        </span>
        <span aria-hidden="true" className="action-button__label">
            {label}
        </span>
    </button>
);
