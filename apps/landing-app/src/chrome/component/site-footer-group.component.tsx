import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly title: string;
}

export const SiteFooterGroup = ({ children, title }: Props) => (
    <div className="site-footer__group">
        <p className="site-footer__group-title">{title}</p>
        {children}
    </div>
);
