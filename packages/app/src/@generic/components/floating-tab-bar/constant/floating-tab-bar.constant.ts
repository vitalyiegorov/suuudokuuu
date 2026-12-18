import { SpacingConstant } from '@suuudokuuu/ui/theme';
import { Platform } from 'react-native';

export const FloatingTabBarPillRadius = 999;
export const FloatingTabBarBottomMargin = Platform.select({ web: 0, default: 16 });
export const FloatingTabBarMaxWidth = 420;
export const FloatingTabBarBlurIntensity = 80;
export const FloatingTabBarWashAlpha = 0.72;
export const FloatingTabBarEdgeFadeHeight = Platform.select({ web: 76, default: 96 });
export const FloatingTabBarItemHeight = 56;
export const FloatingTabBarIconSize = 22;
export const FloatingTabBarFocusedSegmentAlpha = 0.12;
export const FloatingTabBarLabelMinimumScale = 0.8;
export const FloatingTabBarRowPadding = SpacingConstant.xs;
const FloatingTabBarContentBreathingRoom = 12;
const FloatingTabBarFootprintHeight = FloatingTabBarItemHeight + FloatingTabBarRowPadding * 2 + FloatingTabBarBottomMargin;
export const FloatingTabBarOccupiedHeight = FloatingTabBarFootprintHeight + FloatingTabBarContentBreathingRoom;
