import { Text, View } from 'react-native';

import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly title: string;
}

export const ScoringSection = ({ children, title }: Props) => (
    <View style={styles.section}>
        <Text style={styles.heading}>{title}</Text>
        {children}
    </View>
);
