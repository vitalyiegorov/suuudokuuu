export const bell = (distance: number, width: number): number =>
  Math.exp(-(distance * distance) / width);
