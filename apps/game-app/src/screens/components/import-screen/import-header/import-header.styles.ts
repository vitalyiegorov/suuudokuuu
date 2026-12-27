import { StyleSheet } from 'react-native-unistyles';

import { ShortScreenHeightConstant } from '../../../../@generic/constants/short-screen-height.constant.ts';
import { ImportHeaderHeightConstant } from '../constants/import-header-height.constant.ts';

const narrowFrameWidth = 360;
const regularTitleSize = 22;
const resetSize = 44;

export const ImportHeaderStyles = StyleSheet.create((theme, rt) => ({
    container: {
        alignItems: 'center',
        alignSelf: 'center',
        flexDirection: 'row',
        flexShrink: 0,
        gap: theme.spacing.sm,
        height: ImportHeaderHeightConstant - (rt.screen.height < ShortScreenHeightConstant ? theme.spacing.md : 0),
        maxWidth: '100%',
        paddingTop: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.lg : theme.spacing.sm
    },
    resetSlot: { flexShrink: 0, height: resetSize, width: resetSize },
    reset: {
        alignItems: 'flex-start',
        height: resetSize,
        justifyContent: 'center',
        width: resetSize,
        _web: {
            cursor: 'pointer'
        }
    },
    resetPressed: {
        opacity: 0.6
    },
    title: {
        flex: 1,
        fontSize: rt.screen.width < narrowFrameWidth ? theme.typography.size.lg : regularTitleSize,
        marginBottom: 0,
        textAlign: 'center'
    }
}));
