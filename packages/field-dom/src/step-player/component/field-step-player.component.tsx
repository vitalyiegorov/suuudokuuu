"use client";

import { useFieldSnapshot } from "@suuudokuuu/field-core/react";

import { isDefined } from "@rnw-community/shared";

import { getFieldStepDotState } from "../util/get-field-step-dot-state.util.ts";

import type { FieldStepPlayerLabelsInterface } from "../interface/field-step-player-labels.interface.ts";
import type { FieldNarrationRendererType } from "../type/field-narration-renderer.type.ts";
import type { FieldEngine } from "@suuudokuuu/field-core";

const maxProgressDots = 9;

interface Props {
  readonly engine: FieldEngine;
  readonly labels: FieldStepPlayerLabelsInterface;
  readonly narrationRenderer: FieldNarrationRendererType;
}

export const FieldStepPlayer = ({ engine, labels, narrationRenderer }: Props) => {
  const snapshot = useFieldSnapshot(engine);
  const { hintPageCount, stepIndex, stepScript } = snapshot;

  const hasStepScript = isDefined(stepScript);
  const steps = stepScript?.steps.slice(0, hintPageCount) ?? [];
  const currentStep = steps.at(stepIndex);
  const narration = isDefined(currentStep) ? narrationRenderer(currentStep) : null;
  const progressLabel = hasStepScript ? labels.stepProgress(stepIndex + 1, steps.length) : "";
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex >= steps.length - 1;
  const forwardLabel = isLastStep ? labels.applySteps : labels.nextStep;
  const hasProgressCount = steps.length > maxProgressDots;

  const handleBack = () => {
    engine.stepScriptBack();
  };

  const handleForward = () => {
    if (isLastStep) {
      engine.applyStepScript();
    } else {
      engine.stepScriptNext();
    }
  };

  return (
    <div
      {...(hasStepScript && { "aria-label": labels.stepPlayer, role: "group" })}
      className="field-step-player"
      data-active={hasStepScript}
    >
      {hasStepScript &&
        (hasProgressCount ? (
          <span className="field-step-player__progress-count">{progressLabel}</span>
        ) : (
          <ol aria-label={progressLabel} className="field-step-player__progress">
            {steps.map((_step, dotIndex) => (
              <li
                className="field-step-player__dot"
                data-state={getFieldStepDotState(dotIndex, stepIndex)}
                key={dotIndex}
              />
            ))}
          </ol>
        ))}
      <p aria-live="polite" className="field-step-player__narration">
        {narration}
      </p>
      {hasStepScript && (
        <div className="field-step-player__controls">
          <button
            aria-disabled={isFirstStep}
            className="field-step-player__control"
            onClick={handleBack}
            type="button"
          >
            {labels.previousStep}
          </button>
          <button
            className="field-step-player__control"
            data-primary="true"
            onClick={handleForward}
            type="button"
          >
            {forwardLabel}
          </button>
        </div>
      )}
    </div>
  );
};
