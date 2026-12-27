import { StyleSheet } from 'react-native';

import { FloatingTabBarConstant } from '../constant/floating-tab-bar.constant.ts';

const FloatingTabBarMaxWidth = 420;

export const FloatingTabBarSurfaceStyles = StyleSheet.create({
    pill: {
        borderCurve: 'continuous',
        borderRadius: FloatingTabBarConstant.pillRadius,
        borderWidth: 1,
        maxWidth: FloatingTabBarMaxWidth,
        overflow: 'hidden',
        width: '100%'
    }
});
