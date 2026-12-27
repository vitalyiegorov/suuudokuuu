import { Trans, useLingui } from "@lingui/react/macro";
import { View } from "react-native";

import { RelaxedMaxMistakesConstant } from "../../@generic/constant/relaxed-max-mistakes.constant.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { HomeScreenStyles as styles } from "../style/home-screen.style.ts";

import { HomeScreenMistakesOption } from "./home-screen-mistakes-option.component.tsx";

export const HomeScreenMistakes = () => {
  const { t } = useLingui();

  return (
    <View style={styles.fieldGroup}>
      <BlackText style={styles.fieldLabel}>
        <Trans>Mistakes</Trans>
      </BlackText>

      <View style={styles.mistakeGrid}>
        <HomeScreenMistakesOption
          description={t`No limit`}
          maxMistakes={RelaxedMaxMistakesConstant}
          title={t`Relaxed`}
        />
        <HomeScreenMistakesOption
          description={t`Three mistakes`}
          maxMistakes={3}
          title={t`Standard`}
        />
        <HomeScreenMistakesOption
          description={t`Zero mistakes`}
          maxMistakes={0}
          title={t`Hardcore`}
        />
      </View>
    </View>
  );
};
