"use client";

import "@suuudokuuu/field-dom/styles.css";
import { setupI18n } from "@lingui/core";
import { FieldEngine, findStepScript } from "@suuudokuuu/field-core";
import { useFieldSnapshot } from "@suuudokuuu/field-core/react";
import { FieldGame, getGivenCellKeys } from "@suuudokuuu/field-dom";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { createTechniqueStrategies } from "@suuudokuuu/techniques";
import { useEffect, useRef, useState } from "react";

import { isDefined } from "@rnw-community/shared";

import { SITE_PLAY_URL } from "../../@generic/constant/site-play-url.constant.ts";
import { CLIENT_MESSAGES } from "../../i18n/constant/client-messages.constant.ts";
import { revealBoard } from "../../puzzle/util/reveal-board.util.ts";
import { buildFieldLabels } from "../util/build-field-labels.util.ts";
import { renderTechniqueNarration } from "../util/render-technique-narration.util.ts";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

const createEngine = (board: string, technique: SolutionTechniqueEnum): FieldEngine => {
  const engine = new FieldEngine({
    sudokuString: board,
    difficulty: DifficultyEnum.Hard,
    showAutoCandidates: true,
  });
  const script = findStepScript(
    engine.Sudoku,
    createTechniqueStrategies().filter((strategy) => strategy.technique === technique),
  );

  if (isDefined(script)) {
    engine.startStepScript(script);
  }

  return engine;
};

interface Props {
  board: string;
  technique: SolutionTechniqueEnum;
  readonly onClose: () => void;
}

export const TechniqueLiveBoard = ({ board, onClose, technique }: Props) => {
  const [i18n] = useState(() =>
    setupI18n({ locale: document.documentElement.lang, messages: CLIENT_MESSAGES }),
  );
  const fieldLabels = buildFieldLabels(i18n);
  const [engine, setEngine] = useState(() => createEngine(board, technique));
  const boardRef = useRef<HTMLDivElement>(null);
  const snapshot = useFieldSnapshot(engine);
  const givenCellKeys = getGivenCellKeys(board);
  const isWalkthroughRunning = isDefined(snapshot.stepScript);

  useEffect(() => {
    revealBoard(boardRef.current);
  }, [isWalkthroughRunning]);

  const handleShowTechnique = () => {
    setEngine(createEngine(board, technique));
  };

  const handleTryAlone = () => engine.stopStepScript();

  return (
    <div className="technique-embed__live" ref={boardRef}>
      <FieldGame
        engine={engine}
        givenCellKeys={givenCellKeys}
        labels={fieldLabels}
        narrationRenderer={renderTechniqueNarration}
      />
      <div className="difficulty-board__actions">
        {isWalkthroughRunning ? (
          <button className="technique-embed__action" onClick={handleTryAlone} type="button">
            Try it yourself
          </button>
        ) : (
          <button className="technique-embed__action" onClick={handleShowTechnique} type="button">
            Show me the steps
          </button>
        )}
        <button className="technique-embed__back" onClick={onClose} type="button">
          Back to the worked example
        </button>
      </div>
      {isWalkthroughRunning ? null : (
        <p className="technique-embed__footer">
          Pick a cell, type a digit, switch to notes for candidates, and undo whenever you like.{" "}
          <a href={SITE_PLAY_URL}>Play full puzzles</a>.
        </p>
      )}
    </div>
  );
};
