import { Plural, Trans } from "@lingui/react/macro";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { SolvePathBuilder } from "../../solver/class/solve-path-builder.class.ts";
import { SolvePathList } from "../../solver/component/solve-path-list.component.tsx";
import { getSolvePathTechniques } from "../../solver/util/get-solve-path-techniques.util.ts";
import { TechniqueLinkList } from "../../technique/component/technique-link-list.component.tsx";

import type { FamousPuzzleInterface } from "../interface/famous-puzzle.interface.ts";

const FORCING_CHAIN_TECHNIQUES = new Set([
  SolutionTechniqueEnum.NishioForcingChain,
  SolutionTechniqueEnum.CellForcingChain,
  SolutionTechniqueEnum.RegionForcingChain,
]);

interface Props {
  puzzle: FamousPuzzleInterface;
}

export const FamousPuzzleWalkthrough = ({ puzzle }: Props) => {
  const { revealedCellCount, steps } = new SolvePathBuilder(puzzle.givens).build();
  const forcingChainStepCount = steps.filter((step) =>
    FORCING_CHAIN_TECHNIQUES.has(step.technique),
  ).length;
  const { name } = puzzle;
  const stepCount = steps.length;
  const techniqueLinks = <TechniqueLinkList techniques={getSolvePathTechniques(steps)} />;

  return (
    <>
      <p>
        <Plural
          value={stepCount}
          one={
            <Trans>
              Suuudokuuu’s source-available engine solves {name} in # step, reaching for the
              cheapest technique that still makes progress, exactly as it does when it rates a
              puzzle.
            </Trans>
          }
          other={
            <Trans>
              Suuudokuuu’s source-available engine solves {name} in # steps, reaching for the
              cheapest technique that still makes progress, exactly as it does when it rates a
              puzzle.
            </Trans>
          }
        />{" "}
        <Plural
          value={forcingChainStepCount}
          one={
            <Trans>
              # of those steps is a forcing chain: the engine assumes a candidate, follows its
              consequences until something breaks, and removes the assumption.
            </Trans>
          }
          other={
            <Trans>
              # of those steps are forcing chains: the engine assumes a candidate, follows its
              consequences until something breaks, and removes the assumption.
            </Trans>
          }
        />{" "}
        <Plural
          value={revealedCellCount}
          one={
            <Trans>
              At # point even that runs dry — no technique the engine implements moves the grid —
              and the walkthrough says so, fills the cell with the fewest candidates from the
              verified solution, and carries on with logic from there.
            </Trans>
          }
          other={
            <Trans>
              At # points even that runs dry — no technique the engine implements moves the grid —
              and the walkthrough says so, fills the cell with the fewest candidates from the
              verified solution, and carries on with logic from there.
            </Trans>
          }
        />{" "}
        <Trans>Every other step is a named deduction you can check by hand.</Trans>
      </p>
      <p>
        <Trans>Along the way the walkthrough uses {techniqueLinks}.</Trans>
      </p>
      <details>
        <summary>
          <Plural value={stepCount} one="Show all # step" other="Show all # steps" />
        </summary>
        <SolvePathList steps={steps} />
      </details>
    </>
  );
};
