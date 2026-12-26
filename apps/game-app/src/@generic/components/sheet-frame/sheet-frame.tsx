import { Stack } from 'expo-router';
import { use } from 'react';

import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { getSheetBackgroundColor } from '../../utils/get-sheet-background-color.util.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly accessibilityLabel: string;
    readonly children: ReactNode;
    readonly detents: readonly number[];
    readonly isContentSized?: boolean;
}

export const SheetFrame = ({ children, detents }: Props) => {
    const { colorScheme, theme } = use(ThemeContext);

    const screenOptions = {
        contentStyle: { backgroundColor: getSheetBackgroundColor(theme, colorScheme) },
        sheetAllowedDetents: [...detents]
    };

    return (
        <>
            <Stack.Screen options={screenOptions} />
            {children}
        </>
    );
};
