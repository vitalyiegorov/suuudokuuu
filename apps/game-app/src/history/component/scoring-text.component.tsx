import { use } from 'react';
import { Text } from 'react-native';

import { ThemeContext } from '../../theme/context/theme.context.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const ScoringText = ({ children }: Props) => {
    const { theme } = use(ThemeContext);

    const textStyle = { color: theme.colors.text.primary };

    return <Text style={textStyle}>{children}</Text>;
};
