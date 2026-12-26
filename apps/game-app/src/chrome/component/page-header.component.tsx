import { useLingui } from '@lingui/react/macro';
import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { use } from 'react';

import { isNotEmptyString } from '@rnw-community/shared';

import { ThemeContext } from '../../theme/context/theme.context.ts';

import { HtmlThemeColor } from './html-theme-color.component.tsx';

interface Props {
    readonly title?: string;
}

export const PageHeader = ({ title = '' }: Props) => {
    const { colorScheme, theme } = use(ThemeContext);
    const { t } = useLingui();

    const pageTitle = t`SuuudokuuU The Game`;
    const statusBarStyle = colorScheme === ColorSchemaEnum.Dark ? 'light' : 'dark';
    const screenTitle = isNotEmptyString(title) ? title : pageTitle;

    const options = { title: screenTitle };

    return (
        <>
            <HtmlThemeColor color={theme.colors.background} />

            <StatusBar style={statusBarStyle} />

            <Stack.Screen options={options} />
        </>
    );
};
