import { ReactivityKeyEnum, SettingsService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';

import { databaseQueryAtom } from '../../storage/util/database-query-atom.util.ts';

export const settingsAtom = databaseQueryAtom(
    [ReactivityKeyEnum.Settings],
    Effect.flatMap(SettingsService, settingsService => settingsService.get)
);
