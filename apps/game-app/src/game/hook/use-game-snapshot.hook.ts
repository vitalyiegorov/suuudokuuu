import { useFieldSnapshot } from '@suuudokuuu/field-core/react';
import { use } from 'react';

import { GameContext } from '../context/game.context.tsx';

import type { FieldSnapshotInterface } from '@suuudokuuu/field-core';

export const useGameSnapshot = (): FieldSnapshotInterface => {
    const { engine } = use(GameContext);

    return useFieldSnapshot(engine);
};
