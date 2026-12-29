"use client";

import { track } from "@vercel/analytics";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import type { ReactNode } from "react";

const TechniqueLiveBoard = dynamic(
  async () => (await import("./technique-live-board.component.tsx")).TechniqueLiveBoard,
  {
    ssr: false,
  },
);

interface Props {
  board: string;
  technique: SolutionTechniqueEnum;
  techniqueName: string;
  children: ReactNode;
}

export const TechniquePlayableBoard = ({ board, children, technique, techniqueName }: Props) => {
  const [isLive, setIsLive] = useState(false);
  const hasOpenedRef = useRef(false);
  const startButtonRef = useRef<HTMLButtonElement>(null);

  const handleShowLive = () => {
    if (!hasOpenedRef.current) {
      track("island_opened", { technique: techniqueName });
      hasOpenedRef.current = true;
    }

    setIsLive(true);
  };

  const handleShowStatic = () => {
    flushSync(() => setIsLive(false));
    startButtonRef.current?.focus();
  };

  return (
    <div className="technique-embed">
      {isLive ? (
        <TechniqueLiveBoard board={board} onClose={handleShowStatic} technique={technique} />
      ) : null}
      <div className="technique-embed__static">
        {children}
        <button
          className="hero__cta"
          disabled={isLive}
          onClick={handleShowLive}
          ref={startButtonRef}
          type="button"
        >
          Show me step by step
        </button>
      </div>
    </div>
  );
};
