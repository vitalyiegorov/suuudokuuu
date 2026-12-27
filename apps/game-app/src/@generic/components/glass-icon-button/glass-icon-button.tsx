import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';

import { AppIconButton } from '../app-icon-button/app-icon-button.tsx';

import { GlassIconButtonStyles as styles } from './glass-icon-button.styles.ts';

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
