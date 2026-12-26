import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { ScreenActionBarStyles as styles } from '../style/screen-action-bar.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly left?: ReactNode;
    readonly right?: ReactNode;
}

export const ScreenActionBar = ({ children, left, right }: Props) => (
    <View style={styles.container}>
        {isDefined(left) ? <View style={styles.side}>{left}</View> : null}
        <View style={styles.main}>{children}</View>
        {isDefined(right) ? <View style={styles.side}>{right}</View> : null}
    </View>
);
