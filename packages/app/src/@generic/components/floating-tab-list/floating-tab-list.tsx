import { View } from 'react-native';

import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

interface Props {
    readonly children: ReactNode;
    readonly style: StyleProp<ViewStyle>;
}

export const FloatingTabList = ({ children, style }: Props) => (
    <View role="tablist" style={style}>
        {children}
    </View>
);
