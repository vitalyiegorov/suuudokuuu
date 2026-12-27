import { SolverEntryCountNotice } from './solver-entry-count-notice.component.tsx';
import { SolverEntryLinkNotice } from './solver-entry-link-notice.component.tsx';

import type { ChangeEvent } from 'react';

const ENTRY_INPUT_ID = 'solver-entry-string';

interface Props {
    cellCount: number;
    isIncomplete: boolean;
    isLinkUnreadable: boolean;
    onChange: (value: string) => void;
    value: string;
}

export const SolverEntryTextField = ({ cellCount, isIncomplete, isLinkUnreadable, onChange, value }: Props) => {
    const linkNotice = isLinkUnreadable ? <SolverEntryLinkNotice /> : null;
    const cellCountNotice = isIncomplete ? <SolverEntryCountNotice cellCount={cellCount} /> : null;

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value);

    return (
        <>
            <label className="solver-entry__label" htmlFor={ENTRY_INPUT_ID}>
                Or paste an 81-cell puzzle — digits for givens; dots, zeros, dashes, x, * or _ for blanks — or a Suuudokuuu share link.
            </label>
            <textarea
                autoComplete="off"
                className="solver-entry__input"
                id={ENTRY_INPUT_ID}
                onChange={handleChange}
                rows={3}
                spellCheck={false}
                value={value}
            />
            {linkNotice}
            {cellCountNotice}
        </>
    );
};
