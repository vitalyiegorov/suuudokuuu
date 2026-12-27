import { type StyleProp, View, type ViewStyle } from 'react-native';

import { AppMetricStripStyles as styles } from '../style/app-metric-strip.style.ts';

interface Props {
    readonly style?: StyleProp<ViewStyle>;
}

export const AppMetricStripSeparator = ({ style }: Props) => {
    const separatorStyles = [styles.separator, style];

    return <View style={separatorStyles} />;
};
