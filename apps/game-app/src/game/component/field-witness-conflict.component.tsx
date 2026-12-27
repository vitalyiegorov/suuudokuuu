import { use } from 'react';
import { Circle } from 'react-native-svg';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { FieldWitnessOverlaySelectorsEnum } from '../enum/field-witness-overlay-selectors.enum.ts';

import type { WitnessBadgeInterface } from '../interface/witness-badge.interface.ts';

const conflictRadiusScale = 1.05;

interface Props {
    readonly badge: WitnessBadgeInterface;
    readonly strokeWidth: number;
}

export const FieldWitnessConflict = ({ badge, strokeWidth }: Props) => {
    const { theme } = use(ThemeContext);

    const radius = badge.radius * conflictRadiusScale;

    return (
        <Circle
            cx={badge.x}
            cy={badge.y}
            fill="none"
            r={radius}
            stroke={theme.colors.danger}
            strokeWidth={strokeWidth}
            testID={FieldWitnessOverlaySelectorsEnum.Outcome}
        />
    );
};
