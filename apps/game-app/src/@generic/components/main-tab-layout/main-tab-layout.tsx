import { isLiquidGlassAvailable } from 'expo-glass-effect';

import { FloatingTabLayout } from '../floating-tab-layout/floating-tab-layout.tsx';
import { NativeTabLayout } from '../native-tab-layout/native-tab-layout.tsx';

export const MainTabLayout = () => (isLiquidGlassAvailable() ? <NativeTabLayout /> : <FloatingTabLayout />);
