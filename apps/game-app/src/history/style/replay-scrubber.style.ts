import { StyleSheet } from 'react-native-unistyles';

import { ReplayScrubberThumbSizeConstant } from '../constant/replay-scrubber-thumb-size.constant.ts';

const ScrubberTrackHeight = 10;
const ScrubberHitAreaMinHeight = 44;

export const ReplayScrubberStyles = StyleSheet.create(theme => ({
    hitArea: {
        justifyContent: 'center',
        minHeight: ScrubberHitAreaMinHeight,
        paddingHorizontal: ReplayScrubberThumbSizeConstant / 2,
        width: '100%'
    },
    rail: {
        borderRadius: theme.radius.pill,
        height: ScrubberTrackHeight,
        left: 0,
        position: 'absolute',
        right: 0
    },
    track: {
        direction: 'ltr',
        height: ScrubberTrackHeight,
        position: 'relative',
        width: '100%'
    },
    fill: {
        borderRadius: theme.radius.pill,
        bottom: 0,
        left: 0,
        marginLeft: -(ReplayScrubberThumbSizeConstant / 2),
        position: 'absolute',
        top: 0
    },
    thumb: {
        borderRadius: ReplayScrubberThumbSizeConstant / 2,
        height: ReplayScrubberThumbSizeConstant,
        marginLeft: -(ReplayScrubberThumbSizeConstant / 2),
        padding: 2,
        position: 'absolute',
        top: (ScrubberTrackHeight - ReplayScrubberThumbSizeConstant) / 2,
        width: ReplayScrubberThumbSizeConstant
    },
    thumbCore: {
        borderRadius: ReplayScrubberThumbSizeConstant / 2,
        flex: 1
    }
}));
