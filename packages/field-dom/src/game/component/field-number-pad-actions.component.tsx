"use client";

import { getCellKey } from "@suuudokuuu/field-core";
import { useFieldSnapshot } from "@suuudokuuu/field-core/react";

import { isDefined, isNotEmptyArray } from "@rnw-community/shared";

import type { FieldCellType } from "../../board/type/field-cell.type.ts";
import type { FieldNumberPadLabelsInterface } from "../interface/field-number-pad-labels.interface.ts";
import type { FieldEngine } from "@suuudokuuu/field-core";

interface Props {
  readonly engine: FieldEngine;
  readonly labels: FieldNumberPadLabelsInterface;
  readonly mistakeCell: FieldCellType | null;
  readonly onClearMistake: () => void;
}

export const FieldNumberPadActions = ({ engine, labels, mistakeCell, onClearMistake }: Props) => {
  const snapshot = useFieldSnapshot(engine);
  const isCandidateMode = snapshot.inputMode === "candidate";
  const { selectedCell } = snapshot;
  const hasMistake =
    isDefined(selectedCell) &&
    isDefined(mistakeCell) &&
    getCellKey(selectedCell) === getCellKey(mistakeCell);
  const canErase =
    isDefined(selectedCell) &&
    (hasMistake ||
      engine.canEraseValue(selectedCell) ||
      isNotEmptyArray(snapshot.candidates[getCellKey(selectedCell)]));
  const isUndoDisabled = !snapshot.canUndo;
  const isRedoDisabled = !snapshot.canRedo;

  const handleToggleInputMode = () => {
    engine.toggleInputMode();
  };

  const handleErase = () => {
    if (canErase) {
      engine.eraseValue(selectedCell);
      engine.clearCandidates(selectedCell);
      onClearMistake();
    }
  };

  const handleUndo = () => {
    engine.undo();
  };

  const handleRedo = () => {
    engine.redo();
  };

  return (
    <div className="field-number-pad__actions">
      <button
        aria-pressed={isCandidateMode}
        className="field-number-pad__action"
        data-active={isCandidateMode}
        onClick={handleToggleInputMode}
        type="button"
      >
        {labels.candidateMode}
      </button>
      <button
        aria-disabled={!canErase}
        className="field-number-pad__action"
        onClick={handleErase}
        type="button"
      >
        {labels.erase}
      </button>
      <button
        aria-disabled={isUndoDisabled}
        className="field-number-pad__action"
        onClick={handleUndo}
        type="button"
      >
        {labels.undo}
      </button>
      <button
        aria-disabled={isRedoDisabled}
        className="field-number-pad__action"
        onClick={handleRedo}
        type="button"
      >
        {labels.redo}
      </button>
    </div>
  );
};
