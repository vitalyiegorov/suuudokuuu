import { type StyleProp, View, type ViewStyle } from 'react-native';

import { AppMetricStripStyles as styles } from '../style/app-metric-strip.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly style?: StyleProp<ViewStyle>;
}

export const AppMetricStrip = ({ children, style }: Props) => {
    const stripStyles = [styles.strip, style];

    return <View style={stripStyles}>{children}</View>;
};
