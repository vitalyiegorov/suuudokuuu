interface Props {
    isSolveDisabled: boolean;
    isSolving: boolean;
    onClear: () => void;
    onLoadSample: () => void;
    onSolve: () => void;
}

export const SolverEntryActions = ({ isSolveDisabled, isSolving, onClear, onLoadSample, onSolve }: Props) => {
    const solveLabel = isSolving ? 'Solving…' : 'Solve step by step';

    return (
        <div className="solver-entry__actions">
            <button className="solver-entry__solve" disabled={isSolveDisabled} onClick={onSolve} type="button">
                {solveLabel}
            </button>
            <button className="solver-entry__action" onClick={onLoadSample} type="button">
                Load a sample puzzle
            </button>
            <button className="solver-entry__action" onClick={onClear} type="button">
                Clear the grid
            </button>
        </div>
    );
};
