import { useUnistyles } from 'react-native-unistyles';

import { appLayoutScreenIsWide } from '../util/app-layout-screen-is-wide.util.ts';

import type { AppLayoutInterface } from '../interface/app-layout.interface.ts';

export const useAppLayout = (): AppLayoutInterface => {
    const { rt } = useUnistyles();
    const { width, height } = rt.screen;

    return {
        sizeClass: appLayoutScreenIsWide({ width, height }) ? 'wide' : 'compact',
        width,
        height
    };
};
