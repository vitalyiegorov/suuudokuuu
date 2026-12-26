import { ENTRY_GRID } from '../constant/entry-grid.constant.ts';

const ENTRY_DIGITS = Array.from({ length: ENTRY_GRID.SIZE }, (_, index) => String(index + 1));

interface Props {
    onEnterValue: (character: string) => void;
}

export const SolverEntryPad = ({ onEnterValue }: Props) => {
    const handleErase = () => {
        onEnterValue(ENTRY_GRID.BLANK_CHARACTER);
    };

    return (
        <div aria-label="Puzzle entry digits" className="solver-entry__pad" role="group">
            {ENTRY_DIGITS.map(digit => {
                const handleEnterDigit = () => {
                    onEnterValue(digit);
                };

                return (
                    <button className="solver-entry__digit" key={digit} onClick={handleEnterDigit} type="button">
                        {digit}
                    </button>
                );
            })}
            <button className="solver-entry__digit" onClick={handleErase} type="button">
                Erase
            </button>
        </div>
    );
};
