import type { ReactNode } from 'react';

interface Props {
    id: string | undefined;
    term: ReactNode;
    children: ReactNode;
}

export const GlossaryEntry = ({ children, id, term }: Props) => (
    <div className="glossary-entry">
        <dt id={id}>{term}</dt>
        <dd>{children}</dd>
    </div>
);
