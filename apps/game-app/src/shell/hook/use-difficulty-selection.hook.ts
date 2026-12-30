import { useEffect, useRef } from "react";

import type { DifficultyEnum } from "@suuudokuuu/generator";

export const useDifficultySelection = (
  difficulty: DifficultyEnum,
  onChange: (difficulty: DifficultyEnum) => void,
) => {
  const unstoredDifficultyRef = useRef<DifficultyEnum | null>(null);

  useEffect(() => {
    const { current: unstoredDifficulty } = unstoredDifficultyRef;

    unstoredDifficultyRef.current = unstoredDifficulty === difficulty ? null : unstoredDifficulty;
  }, [difficulty]);

  return (newDifficulty: DifficultyEnum): boolean => {
    const isChanged = newDifficulty !== (unstoredDifficultyRef.current ?? difficulty);

    if (isChanged) {
      unstoredDifficultyRef.current = newDifficulty;
      onChange(newDifficulty);
    }

    return isChanged;
  };
};
