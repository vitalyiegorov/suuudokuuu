"use client";

import "@suuudokuuu/field-dom/styles.css";
import { setupI18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { FieldEngine } from "@suuudokuuu/field-core";
import { FieldGame, getGivenCellKeys } from "@suuudokuuu/field-dom";
import { useEffect, useReducer, useRef, useState } from "react";

import { isDefined } from "@rnw-community/shared";

import { CLIENT_MESSAGES } from "../../i18n/constant/client-messages.constant.ts";
import { ChatPlayButtons } from "../../product/component/chat-play-buttons.component.tsx";
import { revealBoard } from "../../puzzle/util/reveal-board.util.ts";
import { buildFieldLabels } from "../../technique/util/build-field-labels.util.ts";
import { renderTechniqueNarration } from "../../technique/util/render-technique-narration.util.ts";
import { DIFFICULTY_NAME_MESSAGES } from "../constant/difficulty-name-messages.constant.ts";
import { buildDifficultyPlayUrl } from "../util/build-difficulty-play-url.util.ts";

import type { ChatPlayLabelsInterface } from "../../product/interface/chat-play-labels.interface.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";
import type { SerializedPuzzleInterface } from "@suuudokuuu/puzzle-forge";

interface Props {
  difficulty: DifficultyEnum;
  puzzle: string;
  solution: string;
  readonly chatPlayLabels?: ChatPlayLabelsInterface | undefined;
  readonly selectedCellIndex?: number | undefined;
}

interface LiveBoardState {
  readonly engine: FieldEngine;
  readonly givenCellKeys: ReturnType<typeof getGivenCellKeys>;
  readonly puzzle: string;
  readonly isForging: boolean;
}

enum LiveBoardActionTypeEnum {
  FORGE_STARTED = "FORGE_STARTED",
  FORGE_FAILED = "FORGE_FAILED",
  PUZZLE_FORGED = "PUZZLE_FORGED",
}

type LiveBoardAction =
  | { readonly type: LiveBoardActionTypeEnum.FORGE_STARTED }
  | { readonly type: LiveBoardActionTypeEnum.FORGE_FAILED }
  | {
      readonly type: LiveBoardActionTypeEnum.PUZZLE_FORGED;
      readonly engine: FieldEngine;
      readonly givenCellKeys: ReturnType<typeof getGivenCellKeys>;
      readonly puzzle: string;
    };

const createInitialLiveBoardState = ({
  difficulty,
  puzzle,
  selectedCellIndex,
  solution,
}: Props): LiveBoardState => {
  const engine = new FieldEngine({ sudokuString: puzzle, solutionString: solution, difficulty });

  if (isDefined(selectedCellIndex)) {
    engine.selectCell(engine.Sudoku.Field.flat()[selectedCellIndex]);
  }

  return { engine, givenCellKeys: getGivenCellKeys(puzzle), puzzle, isForging: false };
};

const liveBoardReducer = (state: LiveBoardState, action: LiveBoardAction): LiveBoardState => {
  switch (action.type) {
    case LiveBoardActionTypeEnum.FORGE_STARTED:
      return { ...state, isForging: true };
    case LiveBoardActionTypeEnum.FORGE_FAILED:
      return { ...state, isForging: false };
    case LiveBoardActionTypeEnum.PUZZLE_FORGED:
      return {
        engine: action.engine,
        givenCellKeys: action.givenCellKeys,
        puzzle: action.puzzle,
        isForging: false,
      };
    default:
      return state;
  }
};

export const DifficultyLiveBoard = (props: Props) => {
  const { chatPlayLabels, difficulty } = props;
  const [i18n] = useState(() =>
    setupI18n({ locale: document.documentElement.lang, messages: CLIENT_MESSAGES }),
  );
  const fieldLabels = buildFieldLabels(i18n);
  const [{ engine, givenCellKeys, isForging, puzzle }, dispatch] = useReducer(
    liveBoardReducer,
    props,
    createInitialLiveBoardState,
  );
  const boardRef = useRef<HTMLDivElement>(null);
  const difficultyName = i18n._(DIFFICULTY_NAME_MESSAGES[difficulty]);

  useEffect(() => {
    revealBoard(boardRef.current);
  }, [engine]);

  const startForgedPuzzle = ({ solutionString, sudokuString }: SerializedPuzzleInterface) => {
    dispatch({
      type: LiveBoardActionTypeEnum.PUZZLE_FORGED,
      engine: new FieldEngine({ sudokuString, solutionString, difficulty }),
      givenCellKeys: getGivenCellKeys(sudokuString),
      puzzle: sudokuString,
    });
  };

  const handleNewPuzzle = () => {
    if (isForging) {
      return;
    }

    dispatch({ type: LiveBoardActionTypeEnum.FORGE_STARTED });
    import("@suuudokuuu/puzzle-forge")
      .then(({ forgeSerializablePuzzle }) => startForgedPuzzle(forgeSerializablePuzzle(difficulty)))
      .catch(() => dispatch({ type: LiveBoardActionTypeEnum.FORGE_FAILED }));
  };

  return (
    <div className="difficulty-board__live" ref={boardRef}>
      <FieldGame
        engine={engine}
        givenCellKeys={givenCellKeys}
        labels={fieldLabels}
        narrationRenderer={renderTechniqueNarration}
      />
      <div className="difficulty-board__actions">
        <button
          className="technique-embed__action"
          aria-disabled={isForging}
          onClick={handleNewPuzzle}
          type="button"
        >
          {i18n._(msg`New ${difficultyName} puzzle`)}
        </button>
        <a href={buildDifficultyPlayUrl(difficulty)}>
          {i18n._(msg`Play ${difficultyName} in the full app`)}
        </a>
      </div>
      {chatPlayLabels ? (
        <ChatPlayButtons difficulty={difficulty} labels={chatPlayLabels} puzzle={puzzle} />
      ) : null}
    </div>
  );
};
