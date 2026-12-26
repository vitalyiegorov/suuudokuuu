export const preservesGivens = (puzzle: string, progress: string): boolean =>
    Array.from(puzzle).every((clue, index) => clue === '.' || clue === progress[index]);
