import { use } from 'react';
import { Text, View } from 'react-native';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly title: string;
}

export const ScoringSection = ({ children, title }: Props) => {
    const { theme } = use(ThemeContext);

    const headingStyle = { color: theme.colors.text.primary, fontWeight: 'bold' as const, fontSize: 16, marginTop: 16, marginBottom: 8 };

    return (
        <View style={styles.section}>
            <Text style={headingStyle}>{title}</Text>
            {children}
        </View>
    );
};
