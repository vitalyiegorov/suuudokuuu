const minimumCellFontSize = 1;
const minimumBoardFontScale = 1;

export const getFittedFontSize = (
  requestedFontSize: number,
  maximumFontSize: number,
  fontScale: number,
): number =>
  Math.max(
    minimumCellFontSize,
    Math.min(requestedFontSize * Math.max(minimumBoardFontScale, fontScale), maximumFontSize),
  );
