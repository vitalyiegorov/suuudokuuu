import { MaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { FitText } from '@suuudokuuu/ui';
import { use } from 'react';

import { ThemeContext } from '../../../theme/context/theme.context.tsx';

import { BlackTextStyles } from './black-text.styles.ts';

import type { TextProps } from 'react-native';

interface Props extends TextProps {}

export const BlackText = ({ style, ...props }: Props) => {
    const { theme } = use(ThemeContext);
    const textStyles = [BlackTextStyles.text, { color: theme.colors.text.primary }, style];

    return <FitText maxFontSizeMultiplier={MaxFontSizeMultiplierConstant} style={textStyles} {...props} />;
};
