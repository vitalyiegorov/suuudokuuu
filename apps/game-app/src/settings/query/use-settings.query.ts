import { useAtomValue } from '@effect/atom-react/Hooks';
import { ReactivityKeyEnum, SettingsService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as AsyncResult from 'effect/reactivity/AsyncResult';

import { databaseQueryAtom } from '../../@generic/utils/database-query-atom.util.ts';
import { getDefaultSettings } from '../utils/get-default-settings.util.ts';

export const settingsAtom = databaseQueryAtom(
    [ReactivityKeyEnum.Settings],
    Effect.flatMap(SettingsService, settingsService => settingsService.get)
);

export const useSettings = () => AsyncResult.getOrElse(useAtomValue(settingsAtom), getDefaultSettings);
