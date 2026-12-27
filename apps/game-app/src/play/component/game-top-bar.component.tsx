import { View } from 'react-native';

import { GameScreenStyles as styles } from '../style/game-screen.style.ts';

import { GameActions } from './game-actions.component.tsx';
import { GameRunHud } from './game-run-hud.component.tsx';
import { GameStatusBlock } from './game-status-block.component.tsx';

interface Props {
    readonly onExit: () => void;
}

export const GameTopBar = ({ onExit }: Props) => (
    <>
        <View style={styles.topBar}>
            <GameStatusBlock />
            <GameActions onExit={onExit} />
        </View>
        <GameRunHud />
    </>
);
