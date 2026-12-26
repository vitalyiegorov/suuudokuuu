import { use } from 'react';

import { isDefined } from '@rnw-community/shared';

import { GameContext } from '../../game/context/game.context.tsx';
import { useConfirmRunReplacement } from '../../game/hook/use-confirm-run-replacement.hook.ts';

import type { useImportAssessment } from './use-import-assessment.hook.ts';

export const useImportPlay = (
    uniqueAssessment: ReturnType<typeof useImportAssessment>['uniqueAssessment'],
    puzzleString: string,
    entryString: string
) => {
    const { createFromImport } = use(GameContext);
    const confirmRunReplacement = useConfirmRunReplacement();

    return () => {
        if (isDefined(uniqueAssessment)) {
            confirmRunReplacement(() => createFromImport(puzzleString, uniqueAssessment, entryString));
        }
    };
};
