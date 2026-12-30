import { Trans, useLingui } from "@lingui/react/macro";
import { TECHNIQUE_NAMES } from "@suuudokuuu/techniques";
import { useId } from "react";

import { SITE_PLAY_URL } from "../../@generic/constant/site-play-url.constant.ts";
import { buildTechniqueExample } from "../util/build-technique-example.util.ts";
import { buildTechniqueNarrations } from "../util/build-technique-narrations.util.ts";

import { TechniqueExampleBoard } from "./technique-example-board.component.tsx";
import { TechniqueExampleSolverOutput } from "./technique-example-solver-output.component.tsx";
import { TechniquePlayableBoard } from "./technique-playable-board.component.tsx";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import type { ReactNode } from "react";

interface Props {
  board: string;
  technique: SolutionTechniqueEnum;
  children: ReactNode;
  stepTexts?: readonly string[];
}

export const TechniqueWorkedExample = ({ board, children, stepTexts, technique }: Props) => {
  const { i18n, t } = useLingui();
  const captionId = useId();
  const example = buildTechniqueExample(board, technique);
  const narrations = stepTexts ?? buildTechniqueNarrations(i18n, example);
  const labels = {
    start: t`Show me step by step`,
    showSteps: t`Show me the steps`,
    tryAlone: t`Try it yourself`,
    back: t`Back to the worked example`,
    footer: (
      <Trans>
        Pick a cell, type a digit, switch to notes for candidates, and undo whenever you like.{" "}
        <a href={SITE_PLAY_URL}>Play full puzzles</a>.
      </Trans>
    ),
  };

  if (narrations.length !== example.script.steps.length) {
    throw new Error(`${TECHNIQUE_NAMES[technique]} needs one text for each step of its example.`);
  }

  return (
    <>
      <TechniquePlayableBoard
        board={board}
        labels={labels}
        narrations={narrations}
        script={example.script}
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
