"use client";

import "@suuudokuuu/field-dom/styles.css";
import { useLingui } from "@lingui/react/macro";
import { FieldEngine } from "@suuudokuuu/field-core";
import { useFieldSnapshot } from "@suuudokuuu/field-core/react";
import { FieldBoard, FieldStepPlayer, getGivenCellKeys } from "@suuudokuuu/field-dom";
import { useEffect, useRef, useState } from "react";

import { isDefined } from "@rnw-community/shared";

import { revealBoard } from "../../puzzle/util/reveal-board.util.ts";
import { buildFieldLabels } from "../../technique/util/build-field-labels.util.ts";
import { renderTechniqueNarration } from "../../technique/util/render-technique-narration.util.ts";

import type { SolverStepInterface } from "../interface/solver-step.interface.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";

interface Props {
  step: SolverStepInterface;
  difficulty: DifficultyEnum;
}

const startEngine = (
  { boardBefore, eliminatedCandidates, script }: SolverStepInterface,
  difficulty: DifficultyEnum,
): FieldEngine => {
  const engine = new FieldEngine({
    sudokuString: boardBefore,
    difficulty,
    eliminatedCandidates,
    showAutoCandidates: true,
  });

  engine.startStepScript(script);

  return engine;
};

export const SolverStepPreview = ({ difficulty, step }: Props) => {
  const { i18n } = useLingui();
  const fieldLabels = buildFieldLabels(i18n);
  const [engine] = useState(() => startEngine(step, difficulty));
  const previewRef = useRef<HTMLDivElement>(null);
  const { stepScript } = useFieldSnapshot(engine);
  const isStepApplied = !isDefined(stepScript);
  const givenCellKeys = getGivenCellKeys(step.boardBefore);

  useEffect(() => {
    if (isStepApplied) {
      revealBoard(previewRef.current);
    }
  }, [isStepApplied]);

  return (
    <div className="solver-preview" ref={previewRef}>
      <FieldBoard engine={engine} givenCellKeys={givenCellKeys} labels={fieldLabels.board} />
      <FieldStepPlayer
        engine={engine}
        labels={fieldLabels.stepPlayer}
        narrationRenderer={renderTechniqueNarration}
      />
    </div>
  );
};
