export const getLongestWordLength = (text: string): number =>
  Math.max(...text.split(/[ -]/u).map((word) => word.length));
