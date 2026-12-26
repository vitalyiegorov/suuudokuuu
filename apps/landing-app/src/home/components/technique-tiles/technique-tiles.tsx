const ANSWER_CELL = 10;

interface Props {
    readonly cells: string;
}

export const TechniqueTiles = ({ cells }: Props) => (
    <span aria-hidden className="technique-tiles">
        {Array.from(cells, (cell, index) => {
            const isAnswer = index === ANSWER_CELL;
            const isSame = !isAnswer && cell === cells[ANSWER_CELL];

            return (
                <span data-answer={isAnswer} data-filled={cell !== '.'} data-same={isSame} key={index}>
                    {cell === '.' ? '' : cell}
                </span>
            );
        })}
    </span>
);
