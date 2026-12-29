import type { TechniqueExampleCellInterface } from "../interface/technique-example-cell.interface.ts";

const CANDIDATE_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9];

interface Props {
  cell: TechniqueExampleCellInterface;
}

export const TechniqueExampleCellCandidates = ({ cell }: Props) => (
  <span className="sudoku-cell__candidates">
    {CANDIDATE_VALUES.map((candidateValue) => {
      const isPresent = cell.candidates.includes(candidateValue);
      const isEliminated = cell.eliminatedCandidates.includes(candidateValue);
      const isPattern = cell.patternCandidates.includes(candidateValue);
      const candidateText = isPresent ? candidateValue : "";

      return (
        <span
          className="sudoku-cell__candidate"
          data-eliminated={isEliminated}
          data-pattern={isPattern}
          data-present={isPresent}
          key={candidateValue}
        >
          {candidateText}
        </span>
      );
    })}
  </span>
);
