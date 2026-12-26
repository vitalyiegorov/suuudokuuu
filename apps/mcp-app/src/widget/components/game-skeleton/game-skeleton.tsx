const BOXES = Array.from({ length: 9 }, (_, index) => index);
const KEYS = Array.from({ length: 9 }, (_, index) => index);
const TOOLS = Array.from({ length: 5 }, (_, index) => index);

interface Props {
    readonly canChangeDisplayMode: boolean;
}

export const GameSkeleton = ({ canChangeDisplayMode }: Props) => (
    <div aria-busy="true" aria-label="Preparing your Sudoku" className="game game--skeleton" role="status">
        <div className="game-header">
            <span className="skeleton-block game-skeleton__chip" />
            <div className="game-header__cluster">
                <div className="game-header__stats">
                    <span className="skeleton-block game-skeleton__timer" />
                </div>
                <div className="game-header__actions">
                    <span className="icon-button">
                        <span className="skeleton-block game-skeleton__tool" />
                    </span>
                    {canChangeDisplayMode && (
                        <span className="icon-button">
                            <span className="skeleton-block game-skeleton__tool" />
                        </span>
                    )}
                </div>
            </div>
        </div>
        <div className="game__body">
            <div className="game__playfield">
                <div className="game__board">
                    <div className="field-board game-skeleton__board">
                        {BOXES.map(box => (
                            <span className="skeleton-block" key={box} />
                        ))}
                    </div>
                </div>
            </div>
            <div className="game__controls">
                <div className="game-actions">
                    {TOOLS.map(tool => (
                        <span className="action-button game-skeleton__action" key={tool}>
                            <span className="action-button__icon">
                                <span className="skeleton-block game-skeleton__tool" />
                            </span>
                            <span className="skeleton-block action-button__label game-skeleton__tool-label" />
                        </span>
                    ))}
                </div>
                <div className="game-keypad">
                    {KEYS.map(key => (
                        <span className="skeleton-block game-keypad__digit" key={key} />
                    ))}
                </div>
            </div>
        </div>
    </div>
);
