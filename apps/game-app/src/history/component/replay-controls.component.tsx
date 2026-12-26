import { View } from 'react-native';

import { ReplayControlsSelectorsEnum } from '../enum/replay-controls-selectors.enum.ts';
import { ReplayControlsStyles as styles } from '../style/replay-controls.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const ReplayControls = ({ children }: Props) => (
    <View style={styles.container} testID={ReplayControlsSelectorsEnum.Root}>
        {children}
    </View>
);
