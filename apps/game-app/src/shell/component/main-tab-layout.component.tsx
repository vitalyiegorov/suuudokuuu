import { isLiquidGlassAvailable } from "expo-glass-effect";

import { FloatingTabLayout } from "./floating-tab-layout.component.tsx";
import { NativeTabLayout } from "./native-tab-layout.component.tsx";

export const MainTabLayout = () =>
  isLiquidGlassAvailable() ? <NativeTabLayout /> : <FloatingTabLayout />;
