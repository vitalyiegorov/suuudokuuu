import {
  SafeAreaInsetsContext,
  initialWindowMetrics,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { EdgeFade } from "@rnw-community/react-native-screen-chrome";

export const TabBarFade = () => {
  const insets = useSafeAreaInsets();
  const screenEdgeInsets = {
    ...insets,
    bottom: Math.min(insets.bottom, initialWindowMetrics?.insets.bottom ?? insets.bottom),
  };

  return (
    <SafeAreaInsetsContext value={screenEdgeInsets}>
      <EdgeFade position="bottom" />
    </SafeAreaInsetsContext>
  );
};
