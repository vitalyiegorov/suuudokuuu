const frameBudgetMilliseconds = 22;
const degradationDelayMilliseconds = 500;

export const isConfettiFrameBudgetExceeded = (
  elapsedMilliseconds: number,
  averageFrameDuration: number,
): boolean => {
  "worklet";

  return (
    elapsedMilliseconds > degradationDelayMilliseconds &&
    averageFrameDuration > frameBudgetMilliseconds
  );
};
