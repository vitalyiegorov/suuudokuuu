import { use } from 'react';
import { Text } from 'react-native';

import { ThemeContext } from '../../theme/context/theme.context.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const ScoringValue = ({ children }: Props) => {
    const { theme } = use(ThemeContext);

    const valueStyle = { color: theme.colors.text.primary, fontVariant: ['tabular-nums' as const], fontWeight: 'bold' as const };

    return <Text style={valueStyle}>{children}</Text>;
};
