import { Text, View } from 'react-native';

import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const ScoringListItem = ({ children }: Props) => (
    <View style={styles.listItem}>
        <Text style={styles.text}>{children}</Text>
    </View>
);
