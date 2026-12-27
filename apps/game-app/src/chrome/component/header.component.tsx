import { MaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { FitText } from '@suuudokuuu/ui';
import { use } from 'react';
import { type TextProps } from 'react-native';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { HeaderStyles as styles } from '../style/header.style.ts';

const NonInterScriptPattern = /[\u0590-\u1CFF\u2E80-\uFFFF]/u;

interface Props extends TextProps {
    readonly text: string;
}

export const Header = ({ text, style, ...props }: Props) => {
    const { theme } = use(ThemeContext);

    const fontStyle = NonInterScriptPattern.test(text) ? styles.systemFont : styles.interFont;
    const textStyles = [styles.container, fontStyle, { color: theme.colors.text.primary }, style];

    return (
        <FitText maxFontSizeMultiplier={MaxFontSizeMultiplierConstant} style={textStyles} {...props}>
            {text}
        </FitText>
    );
};
