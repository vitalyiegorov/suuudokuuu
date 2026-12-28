import { msg } from "@lingui/core/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";

import type { MessageDescriptor } from "@lingui/core";

export const DIFFICULTY_NAME_MESSAGES: Readonly<Record<DifficultyEnum, MessageDescriptor>> = {
  [DifficultyEnum.Newbie]: msg`Newbie`,
  [DifficultyEnum.Easy]: msg`Easy`,
  [DifficultyEnum.Medium]: msg`Medium`,
  [DifficultyEnum.Hard]: msg`Hard`,
  [DifficultyEnum.Nightmare]: msg`Nightmare`,
  [DifficultyEnum.Hell]: msg`Hell`,
  [DifficultyEnum.Infinity]: msg`Infinity`,
};
