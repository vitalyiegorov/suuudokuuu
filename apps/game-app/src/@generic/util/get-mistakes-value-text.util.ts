import { RelaxedMaxMistakesConstant } from '../constant/relaxed-max-mistakes.constant.ts';

export const getMistakesValueText = (mistakes: number, maxMistakes: number): string =>
    maxMistakes >= RelaxedMaxMistakesConstant ? String(mistakes) : `${mistakes}/${maxMistakes}`;
