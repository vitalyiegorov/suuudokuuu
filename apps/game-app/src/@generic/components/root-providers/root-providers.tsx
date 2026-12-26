import { RegistryContext } from '@effect/atom-react/RegistryContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SystemMotionProvider } from '../../../preference/component/system-motion-provider.component.tsx';
import { appAtomRegistry } from '../../../storage/constant/app-atom-registry.constant.ts';
import { BootGate } from '../boot-gate/boot-gate.tsx';
import { SafeAreaFloorProvider } from '../safe-area-floor-provider/safe-area-floor-provider.tsx';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

const rootProvidersStyle = { flex: 1 };

export const RootProviders = ({ children }: Props) => (
    <GestureHandlerRootView style={rootProvidersStyle}>
        <RegistryContext value={appAtomRegistry}>
            <BootGate>
                <SafeAreaFloorProvider>
                    <SystemMotionProvider>{children}</SystemMotionProvider>
                </SafeAreaFloorProvider>
            </BootGate>
        </RegistryContext>
    </GestureHandlerRootView>
);
