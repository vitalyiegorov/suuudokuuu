import { Trans } from "@lingui/react/macro";
import { AppCard, AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { BetaPlatformInstructionsStyles as styles } from "../style/beta-platform-instructions.style.ts";

export const BetaPlatformInstructions = () => (
  <>
    <AppCard style={styles.card}>
      <AppText selectable variant="heading">
        <Trans>iOS installation</Trans>
      </AppText>
      <AppText selectable tone="hint">
        <Trans>
          Open this page in Safari on a physical iPhone or iPad. The device must already be
          registered in the Ad Hoc provisioning profile.
        </Trans>
      </AppText>
    </AppCard>

    <AppCard style={styles.card}>
      <AppText selectable variant="heading">
        <Trans>Android installation</Trans>
      </AppText>
      <AppText selectable tone="hint">
        <Trans>
          Your browser may ask for permission to install unknown apps. Android will also show an
          operating-system security warning before installation.
        </Trans>
      </AppText>
    </AppCard>

    <View accessibilityRole="alert" style={styles.warning}>
      <Trans>
        <AppText selectable variant="label">
          Development client required
        </AppText>
        <AppText selectable tone="hint">
          Development clients need Metro, the launch URL configured in{" "}
          <AppText selectable variant="label">
            EXPO_DEV_CLIENT_DEFAULT_LAUNCH_URL
          </AppText>
          , or a compatible update on the{" "}
          <AppText selectable variant="label">
            development
          </AppText>{" "}
          channel. This install flow does not publish an update.
        </AppText>
      </Trans>
    </View>
  </>
);
