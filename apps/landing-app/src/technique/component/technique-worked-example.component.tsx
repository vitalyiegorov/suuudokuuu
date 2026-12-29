import { TECHNIQUE_NAMES } from "@suuudokuuu/techniques";
import { useId } from "react";

import { buildTechniqueExample } from "../util/build-technique-example.util.ts";

import { TechniqueExampleBoard } from "./technique-example-board.component.tsx";
import { TechniqueExampleSolverOutput } from "./technique-example-solver-output.component.tsx";
import { TechniquePlayableBoard } from "./technique-playable-board.component.tsx";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import type { ReactNode } from "react";

interface Props {
  board: string;
  technique: SolutionTechniqueEnum;
  children: ReactNode;
}

export const TechniqueWorkedExample = ({ board, children, technique }: Props) => {
  const captionId = useId();
  const example = buildTechniqueExample(board, technique);

  return (
    <>
      <TechniquePlayableBoard
        board={board}
        technique={technique}
        techniqueName={TECHNIQUE_NAMES[technique]}
      >
        <TechniqueExampleBoard captionId={captionId} example={example} />
      </TechniquePlayableBoard>
      <div className="technique-notes">
        <p id={captionId}>{children}</p>
        <TechniqueExampleSolverOutput example={example} />
      </div>
    </>
  );
};
