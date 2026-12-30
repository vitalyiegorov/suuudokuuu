"use client";

import "@suuudokuuu/field-dom/styles.css";
import { setupI18n } from "@lingui/core";
import { FieldEngine } from "@suuudokuuu/field-core";
import { useFieldSnapshot } from "@suuudokuuu/field-core/react";
import { FieldGame, getGivenCellKeys } from "@suuudokuuu/field-dom";
import { DifficultyEnum, Sudoku, defaultSudokuConfig, getCellKey } from "@suuudokuuu/generator";
import { useEffect, useRef, useState } from "react";

import { isDefined } from "@rnw-community/shared";

import { CLIENT_MESSAGES } from "../../i18n/constant/client-messages.constant.ts";
import { revealBoard } from "../../puzzle/util/reveal-board.util.ts";
import { buildFieldLabels } from "../util/build-field-labels.util.ts";

import type { TechniqueBoardLabelsInterface } from "../interface/technique-board-labels.interface.ts";
import type { StepScriptInterface } from "@suuudokuuu/field-core";

const createEngine = (board: string, script: StepScriptInterface): FieldEngine => {
  const sudoku = Sudoku.fromString(board, defaultSudokuConfig);
  const engine = new FieldEngine({
    sudokuString: board,
    difficulty: DifficultyEnum.Hard,
    candidates: Object.fromEntries(
      sudoku.Field.flat()
        .filter((cell) => sudoku.isBlankCell(cell))
        .map((cell) => [getCellKey(cell), sudoku.getCellCandidates(cell)]),
    ),
  });

  engine.startStepScript(script);

  return engine;
};

interface Props {
  board: string;
  labels: TechniqueBoardLabelsInterface;
  narrations: readonly string[];
  script: StepScriptInterface;
  readonly onClose: () => void;
}

export const TechniqueLiveBoard = ({ board, labels, narrations, onClose, script }: Props) => {
  const [i18n] = useState(() =>
    setupI18n({ locale: document.documentElement.lang, messages: CLIENT_MESSAGES }),
  );
  const fieldLabels = buildFieldLabels(i18n);
  const [engine, setEngine] = useState(() => createEngine(board, script));
  const boardRef = useRef<HTMLDivElement>(null);
  const snapshot = useFieldSnapshot(engine);
  const givenCellKeys = getGivenCellKeys(board);
  const isWalkthroughRunning = isDefined(snapshot.stepScript);

  useEffect(() => {
    revealBoard(boardRef.current);
  }, [isWalkthroughRunning]);

  const renderNarration = () => narrations[snapshot.stepIndex];

  const handleShowTechnique = () => {
    setEngine(createEngine(board, script));
  };

  const handleTryAlone = () => engine.stopStepScript();

  return (
    <div className="technique-embed__live" ref={boardRef}>
      <FieldGame
        engine={engine}
        givenCellKeys={givenCellKeys}
        labels={fieldLabels}
        narrationRenderer={renderNarration}
      />
      <div className="difficulty-board__actions">
        {isWalkthroughRunning ? (
          <button className="technique-embed__action" onClick={handleTryAlone} type="button">
            {labels.tryAlone}
          </button>
        ) : (
          <button className="technique-embed__action" onClick={handleShowTechnique} type="button">
            {labels.showSteps}
          </button>
        )}
        <button className="technique-embed__back" onClick={onClose} type="button">
          {labels.back}
        </button>
      </div>
      {isWalkthroughRunning ? null : <p className="technique-embed__footer">{labels.footer}</p>}
    </div>
  );
};
