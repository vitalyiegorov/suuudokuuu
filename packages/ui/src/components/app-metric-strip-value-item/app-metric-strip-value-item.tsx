import { type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { CompactMaxFontSizeMultiplierConstant, MetricMinimumFontScaleConstant } from '../../theme/constant/font-scaling.constant';
import { AppMetricStripItem } from '../app-metric-strip-item/app-metric-strip-item';
import { AppMetricStripItemStyles as styles } from '../app-metric-strip-item/app-metric-strip-item.styles';
import { FitText } from '../fit-text/fit-text';

interface Props {
    readonly label: string;
    readonly labelStyle?: StyleProp<TextStyle>;
    readonly style?: StyleProp<ViewStyle>;
    readonly testID?: string;
    readonly value: string;
    readonly valueStyle?: StyleProp<TextStyle>;
}

export const AppMetricStripValueItem = ({ label, labelStyle, style, testID, value, valueStyle }: Props) => {
    const valueStyles = [styles.value, valueStyle];

    return (
        <AppMetricStripItem label={label} labelStyle={labelStyle} style={style}>
            <FitText
                adjustsFontSizeToFit
                maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                minimumFontScale={MetricMinimumFontScaleConstant}
                numberOfLines={1}
                style={valueStyles}
                testID={testID}
            >
                {value}
            </FitText>
        </AppMetricStripItem>
    );
};
