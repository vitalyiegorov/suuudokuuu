import { StyleSheet } from "react-native-unistyles";

import { ReplayScrubberThumbSizeConstant } from "../constant/replay-scrubber-thumb-size.constant.ts";

const ScrubberTrackHeight = 10;

export const ReplayScrubberStyles = StyleSheet.create((theme) => ({
  hitArea: {
    justifyContent: "center",
    minHeight: theme.control.sm,
    paddingHorizontal: ReplayScrubberThumbSizeConstant / 2,
    width: "100%",
  },
  rail: {
    backgroundColor: theme.colors.overlayLight,
    borderRadius: theme.radius.pill,
    height: ScrubberTrackHeight,
    left: 0,
    position: "absolute",
    right: 0,
  },
  track: {
    direction: "ltr",
    height: ScrubberTrackHeight,
    position: "relative",
    width: "100%",
  },
  fill: {
    backgroundColor: theme.colors.ink,
    borderRadius: theme.radius.pill,
    bottom: 0,
    left: 0,
    marginLeft: -(ReplayScrubberThumbSizeConstant / 2),
    position: "absolute",
    top: 0,
  },
  thumb: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.pill,
    height: ReplayScrubberThumbSizeConstant,
    marginLeft: -(ReplayScrubberThumbSizeConstant / 2),
    padding: theme.spacing.xs / 2,
    position: "absolute",
    top: (ScrubberTrackHeight - ReplayScrubberThumbSizeConstant) / 2,
    width: ReplayScrubberThumbSizeConstant,
  },
  thumbCore: {
    backgroundColor: theme.colors.ink,
    borderRadius: theme.radius.pill,
    flex: 1,
  },
}));
