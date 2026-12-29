import { useId } from "react";

import { TechniqueExampleBoard } from "../../technique/component/technique-example-board.component.tsx";
import { TechniqueExampleSolverOutput } from "../../technique/component/technique-example-solver-output.component.tsx";
import { buildTechniqueExample } from "../../technique/util/build-technique-example.util.ts";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

interface Props {
  readonly board: string;
  readonly technique: SolutionTechniqueEnum;
}

export const TipBoard = ({ board, technique }: Props) => {
  const captionId = useId();
  const example = buildTechniqueExample(board, technique);

  return (
    <div className="technique-embed">
      <TechniqueExampleBoard captionId={captionId} example={example} />
      <p id={captionId}>The highlighted cells are the pattern the solver found on this board.</p>
      <TechniqueExampleSolverOutput example={example} />
    </div>
  );
};
