import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';

import { GlassIconButtonStyles as styles } from '../style/glass-icon-button.style.ts';

import { AppIconButton } from './app-icon-button.component.tsx';

import type { ComponentProps } from 'react';

interface Props extends ComponentProps<typeof AppIconButton> {}

export const GlassIconButton = (props: Props) => {
    if (!isLiquidGlassAvailable()) {
        return <AppIconButton variant="inverted" {...props} />;
    }

    return (
        <GlassView glassEffectStyle="regular" style={styles.glass}>
            <AppIconButton {...props} variant="glass" />
        </GlassView>
    );
};
