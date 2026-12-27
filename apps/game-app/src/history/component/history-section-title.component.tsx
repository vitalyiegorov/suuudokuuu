import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { HistorySectionTitleStyles as styles } from '../style/history-section-title.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const HistorySectionTitle = ({ children }: Props) => (
    <BlackText accessibilityRole="header" style={styles.title}>
        {children}
    </BlackText>
);
