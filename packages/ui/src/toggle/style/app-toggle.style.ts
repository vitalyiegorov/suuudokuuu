import { StyleSheet } from 'react-native-unistyles';

import { APP_TOGGLE_SIZE } from '../constant/app-toggle-size.constant.ts';

export const AppToggleStyles = StyleSheet.create(theme => ({
    knob: {
        borderRadius: APP_TOGGLE_SIZE.KNOB / 2,
        height: APP_TOGGLE_SIZE.KNOB,
        width: APP_TOGGLE_SIZE.KNOB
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
        borderRadius: APP_TOGGLE_SIZE.TRACK_HEIGHT / 2,
        flexDirection: 'row',
        height: APP_TOGGLE_SIZE.TRACK_HEIGHT,
        overflow: 'hidden',
        paddingHorizontal: APP_TOGGLE_SIZE.KNOB_INSET,
        width: APP_TOGGLE_SIZE.TRACK_WIDTH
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
