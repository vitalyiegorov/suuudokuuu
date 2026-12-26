const BOARD_SIZE = 9;
const BOX_SIZE = 3;
const BOX_GAP = 0.35;
const TILE = 'h.86v.86h-.86z';

const readPlace = (line: number): string => (line + Math.floor(line / BOX_SIZE) * BOX_GAP).toFixed(2);

const drawTiles = (givens: string, isClue: boolean): string =>
    Array.from(givens, (given, cell) => {
        const isGiven = given !== '.';

        return isGiven === isClue ? `M${readPlace(cell % BOARD_SIZE)} ${readPlace(Math.floor(cell / BOARD_SIZE))}${TILE}` : '';
    }).join('');

interface Props {
    readonly givens: string;
}

export const LevelBoard = ({ givens }: Props) => (
    <svg aria-hidden className="level-board" viewBox="0 0 9.6 9.6">
        <path className="level-board__blanks" d={drawTiles(givens, false)} />
        <path d={drawTiles(givens, true)} />
    </svg>
);
