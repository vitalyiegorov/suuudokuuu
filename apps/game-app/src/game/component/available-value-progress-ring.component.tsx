import { use } from 'react';
import Svg, { Circle } from 'react-native-svg';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DigitButtonExhaustedProgressConstant } from '../constant/digit-button-exhausted-progress.constant.ts';
import { PanelControlSizeConstant } from '../constant/panel-control-size.constant.ts';
import { AvailableValuesItemStyles as styles } from '../style/available-values-item.style.ts';

const StrokeWidth = 3;
const Center = PanelControlSizeConstant / 2;
const Radius = Center - StrokeWidth / 2;
const Circumference = 2 * Math.PI * Radius;
const RingTransform = `rotate(-90,${Center},${Center})`;
const ViewBox = `0 0 ${PanelControlSizeConstant} ${PanelControlSizeConstant}`;
const FilledOpacity = 0.65;

interface Props {
    readonly progress: number;
}

export const AvailableValueProgressRing = ({ progress }: Props) => {
    const { theme } = use(ThemeContext);

    const normalizedProgress = Math.min(DigitButtonExhaustedProgressConstant, Math.max(0, progress));
    const dashOffset = Circumference * (1 - normalizedProgress / 100);

    return (
        <Svg height="100%" pointerEvents="none" style={styles.progressRing} viewBox={ViewBox} width="100%">
            <Circle cx={Center} cy={Center} fill="none" r={Radius} stroke={theme.colors.numpad.track} strokeWidth={StrokeWidth} />
            <Circle
                cx={Center}
                cy={Center}
                fill="none"
                r={Radius}
                stroke={theme.colors.numpad.trackFilled}
                strokeOpacity={FilledOpacity}
                transform={RingTransform}
                strokeDasharray={Circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                strokeWidth={StrokeWidth}
            />
        </Svg>
    );
};
