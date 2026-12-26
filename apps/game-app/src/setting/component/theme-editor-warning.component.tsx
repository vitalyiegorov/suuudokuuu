import { use } from 'react';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ThemeEditorScreenStyles as styles } from '../style/theme-editor-screen.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const ThemeEditorWarning = ({ children }: Props) => {
    const { theme } = use(ThemeContext);
    const warningStyles = [styles.warning, { color: theme.colors.danger }];

    return <BlackText style={warningStyles}>{children}</BlackText>;
};
