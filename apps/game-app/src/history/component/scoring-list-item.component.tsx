import { View } from 'react-native';

import { ScoringScreenStyles as styles } from '../style/scoring-screen.style.ts';

import { ScoringText } from './scoring-text.component.tsx';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const ScoringListItem = ({ children }: Props) => (
    <View style={styles.listItem}>
        <ScoringText>{children}</ScoringText>
    </View>
);
