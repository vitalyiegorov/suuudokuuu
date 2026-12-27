import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { BlurView } from 'expo-blur';
import { use } from 'react';

import { applyColorAlpha } from '../../@generic/util/apply-color-alpha.util.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { FloatingTabBarBlurIntensity, FloatingTabBarWashAlpha } from '../constant/floating-tab-bar.constant.ts';
import { FloatingTabBarSurfaceStyles as styles } from '../style/floating-tab-bar-surface.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const FloatingTabBarSurface = ({ children }: Props) => {
    const { colorScheme, theme } = use(ThemeContext);

    const blurTint = colorScheme === ColorSchemaEnum.Dark ? 'dark' : 'light';
    const surfaceStyles = [
        styles.pill,
        { backgroundColor: applyColorAlpha(theme.colors.background, FloatingTabBarWashAlpha), borderColor: theme.colors.surface.border }
    ];

    return (
        <BlurView intensity={FloatingTabBarBlurIntensity} style={surfaceStyles} tint={blurTint}>
            {children}
        </BlurView>
    );
};
