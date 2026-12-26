import { CurrentRunService, ReactivityKeyEnum, initialCurrentRun } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';

import { databaseQueryAtom } from '../../storage/util/database-query-atom.util.ts';

export const currentRunAtom = databaseQueryAtom(
    [ReactivityKeyEnum.CurrentRun],
    Effect.flatMap(CurrentRunService, currentRunService =>
        Effect.map(
            currentRunService.get,
            Option.getOrElse(() => initialCurrentRun)
        )
    )
);
