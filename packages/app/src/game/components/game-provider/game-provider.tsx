import { GameContext } from '../../context/game.context';
import { useGameCreation } from '../../hooks/use-game-creation.hook';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const GameProvider = ({ children }: Props) => {
    const creation = useGameCreation();

    return <GameContext value={creation}>{children}</GameContext>;
};
