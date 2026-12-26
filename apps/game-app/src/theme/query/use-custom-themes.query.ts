import { useAtomValue } from '@effect/atom-react/Hooks';
import { CustomThemeService, ReactivityKeyEnum } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as AsyncResult from 'effect/reactivity/AsyncResult';

import { databaseQueryAtom } from '../../@generic/utils/database-query-atom.util.ts';

const customThemesAtom = databaseQueryAtom(
    [ReactivityKeyEnum.CustomThemes],
    Effect.flatMap(CustomThemeService, customThemeService => customThemeService.findAll)
);

export const useCustomThemes = () => AsyncResult.getOrElse(useAtomValue(customThemesAtom), () => []);
