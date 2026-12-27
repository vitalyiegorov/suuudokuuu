export const compareOrdinal = (first: string, second: string): number =>
  Number(first > second) - Number(first < second);
