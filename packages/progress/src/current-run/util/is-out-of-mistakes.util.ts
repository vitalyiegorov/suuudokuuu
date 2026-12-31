import { RelaxedMaxMistakesConstant } from "../constant/relaxed-max-mistakes.constant.ts";

export const isOutOfMistakes = (mistakes: number, maxMistakes: number): boolean =>
  maxMistakes < RelaxedMaxMistakesConstant && mistakes >= maxMistakes;
