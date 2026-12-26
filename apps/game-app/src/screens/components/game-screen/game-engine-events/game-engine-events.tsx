import { useGameEngineEvents } from '../hooks/use-game-engine-events.hook';

import type { FieldRef } from '../../../../game/components/field/field';
import type { RefObject } from 'react';

interface Props {
    readonly fieldRef: RefObject<FieldRef | null>;
}

export const GameEngineEvents = ({ fieldRef }: Props) => {
    useGameEngineEvents(fieldRef);

    return null;
};
