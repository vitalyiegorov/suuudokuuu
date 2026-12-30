import { Trans } from "@lingui/react/macro";
import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { HomeScreenSectionHeaderStyles as styles } from "../style/home-screen-section-header.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children?: ReactNode;
}

export const HomeScreenSectionHeader = ({ children }: Props) => (
  <View style={styles.container}>
    <AppText variant="label">
      <Trans>New game</Trans>
    </AppText>
    {children}
  </View>
);
