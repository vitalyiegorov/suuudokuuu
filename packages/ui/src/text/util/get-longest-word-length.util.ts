export const getLongestWordLength = (text: string): number =>
  Math.max(...text.split(/[ -]/).map((word) => word.length));
