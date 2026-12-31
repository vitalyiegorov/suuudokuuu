import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";

import { EdgeFade } from "@rnw-community/react-native-screen-chrome";

interface Props {
  readonly tabBarHeight: number;
}

const RampHeight = 96;

export const TabBarFade = ({ tabBarHeight }: Props) => {
  const insets = useSafeAreaInsets();
  const fadeInsets = {
    ...insets,
    bottom: Math.max(0, insets.bottom + tabBarHeight - RampHeight / 2),
  };

  return (
    <SafeAreaInsetsContext value={fadeInsets}>
      <EdgeFade height={RampHeight} position="bottom" />
    </SafeAreaInsetsContext>
  );
};
