const TileSpace = 90;
const MinimumColumnCount = 2;
const MaximumColumnCount = 6;

export const getTileColumnCount = (screenWidth: number, fontScale: number): number =>
  Math.min(
    Math.max(Math.floor(screenWidth / (TileSpace * Math.max(fontScale, 1))), MinimumColumnCount),
    MaximumColumnCount,
  );
