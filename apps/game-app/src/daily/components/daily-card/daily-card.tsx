import { use } from 'react';
import { View } from 'react-native';

import { ThemeContext } from '../../../theme/context/theme.context.tsx';

import { DailyCardStyles as styles } from './daily-card.styles.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const DailyCard = ({ children }: Props) => {
    const { theme } = use(ThemeContext);

    const cardStyles = [
        styles.card,
        {
            backgroundColor: theme.colors.surface.group,
            borderColor: theme.colors.surface.border
        }
    ];

    return <View style={cardStyles}>{children}</View>;
};
