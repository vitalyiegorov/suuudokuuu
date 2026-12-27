const DifficultyComplexitySliderPreviewColumnCount = 5;

export const DifficultyComplexityPreviewCells = Array.from(
    { length: DifficultyComplexitySliderPreviewColumnCount ** 2 },
    (_unusedValue, cellIndex) => cellIndex
);
