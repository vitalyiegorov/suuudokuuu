import { RegistryContext } from "@effect/atom-react/RegistryContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ReducedMotionConfig, ReduceMotion } from "react-native-reanimated";

import { SystemMotionProvider } from "../../preference/component/system-motion-provider.component.tsx";
import { appAtomRegistry } from "../../storage/constant/app-atom-registry.constant.ts";

import { BootGate } from "./boot-gate.component.tsx";
import { SafeAreaFloorProvider } from "./safe-area-floor-provider.component.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

const rootProvidersStyle = { flex: 1 };

export const RootProviders = ({ children }: Props) => (
  <GestureHandlerRootView style={rootProvidersStyle}>
    <ReducedMotionConfig mode={ReduceMotion.Never} />

    <RegistryContext value={appAtomRegistry}>
      <BootGate>
        <SafeAreaFloorProvider>
          <SystemMotionProvider>{children}</SystemMotionProvider>
        </SafeAreaFloorProvider>
      </BootGate>
    </RegistryContext>
  </GestureHandlerRootView>
);
