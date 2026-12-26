import type { ReactNode } from 'react';

interface Props {
    readonly title: string;
    readonly description: string;
    readonly children?: ReactNode;
}

export const WidgetMessage = ({ children, description, title }: Props) => (
    <div className="widget-message" role="alert">
        <h2 className="widget-message__title">{title}</h2>
        <p className="widget-message__description">{description}</p>
        {children}
    </div>
);
