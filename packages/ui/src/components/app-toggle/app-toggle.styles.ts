import { StyleSheet } from 'react-native-unistyles';

import { AppToggleKnobInset, AppToggleKnobSize, AppToggleTrackHeight, AppToggleTrackWidth } from './constant/app-toggle-size.constant';

export const AppToggleStyles = StyleSheet.create(theme => ({
    knob: {
        borderRadius: AppToggleKnobSize / 2,
        height: AppToggleKnobSize,
        width: AppToggleKnobSize
    },
    pressable: {
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.85
            }
        }
    },
    track: {
        alignItems: 'center',
        borderCurve: 'continuous',
        borderRadius: AppToggleTrackHeight / 2,
        flexDirection: 'row',
        height: AppToggleTrackHeight,
        overflow: 'hidden',
        paddingHorizontal: AppToggleKnobInset,
        width: AppToggleTrackWidth
    },
    trackFill: {
        backgroundColor: theme.colors.text.primary,
        bottom: 0,
        left: 0,
        position: 'absolute',
        right: 0,
        top: 0
    }
}));
