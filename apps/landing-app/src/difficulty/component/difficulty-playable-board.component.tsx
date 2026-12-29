"use client";

import { track } from "@vercel/analytics";
import dynamic from "next/dynamic";
import { useState } from "react";

import type { ChatPlayLabelsInterface } from "../../product/interface/chat-play-labels.interface.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";
import type { SerializedPuzzleInterface } from "@suuudokuuu/puzzle-forge";
import type { MouseEvent, ReactNode } from "react";

const DifficultyLiveBoard = dynamic(
  async () => (await import("./difficulty-live-board.component.tsx")).DifficultyLiveBoard,
  {
    ssr: false,
  },
);

const findTappedCellIndex = ({
  clientX,
  clientY,
  currentTarget,
  detail,
}: MouseEvent<HTMLButtonElement>): number => {
  const isPointerTap = detail > 0;
  const tappedElements = isPointerTap ? document.elementsFromPoint(clientX, clientY) : [];
  const cells = currentTarget.parentElement?.querySelectorAll(".sudoku-cell") ?? [];

  return Array.from(cells).findIndex((cell) => tappedElements.includes(cell));
};

interface Props {
  readonly puzzle: Pick<SerializedPuzzleInterface, "solutionString" | "sudokuString"> & {
    readonly difficulty: DifficultyEnum;
  };
  playLabel: string;
  loadingLabel: string;
  children: ReactNode;
  readonly chatPlayLabels?: ChatPlayLabelsInterface | undefined;
  readonly focusCellIndex?: number | undefined;
}

export const DifficultyPlayableBoard = ({
  chatPlayLabels,
  children,
  focusCellIndex,
  loadingLabel,
  playLabel,
  puzzle: { difficulty, solutionString, sudokuString },
}: Props) => {
  const [isLive, setIsLive] = useState(false);
  const [selectedCellIndex, setSelectedCellIndex] = useState(focusCellIndex);
  const buttonLabel = isLive ? loadingLabel : playLabel;

  const handlePlay = (event: MouseEvent<HTMLButtonElement>) => {
    const tappedCellIndex = findTappedCellIndex(event);

    if (tappedCellIndex >= 0) {
      setSelectedCellIndex(tappedCellIndex);
    }

    track("board_opened", { difficulty });
    setIsLive(true);
  };

  return (
    <>
      {isLive ? (
        <DifficultyLiveBoard
          chatPlayLabels={chatPlayLabels}
          difficulty={difficulty}
          puzzle={sudokuString}
          selectedCellIndex={selectedCellIndex}
          solution={solutionString}
        />
      ) : null}
      <div className="difficulty-board__static">
        <div className="difficulty-board__start">
          {children}
          <button
            className="hero__cta difficulty-board__play"
            disabled={isLive}
            onClick={handlePlay}
            type="button"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </>
  );
};
