import { RelaxedMaxMistakesConstant } from '../../settings/constant/max-mistakes.constant';

export const getMistakesValueText = (mistakes: number, maxMistakes: number): string =>
    maxMistakes >= RelaxedMaxMistakesConstant ? String(mistakes) : `${mistakes}/${maxMistakes}`;
