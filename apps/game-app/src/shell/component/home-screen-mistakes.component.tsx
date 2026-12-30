import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { AppChoice, AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { RelaxedMaxMistakesConstant } from "../../@generic/constant/relaxed-max-mistakes.constant.ts";
import { HomeScreenStyles as styles } from "../style/home-screen.style.ts";

import { HomeScreenMistakesOption } from "./home-screen-mistakes-option.component.tsx";

export const HomeScreenMistakes = () => {
  const { t } = useLingui();

  return (
    <View style={styles.fieldGroup}>
      <AppText variant="captionStrong">
        <Trans>Mistakes</Trans>
      </AppText>

      <AppChoice accessibilityLabel={t`Mistakes`}>
        <HomeScreenMistakesOption
          description={t`No limit`}
          maxMistakes={RelaxedMaxMistakesConstant}
          title={t`Relaxed`}
        />
        <HomeScreenMistakesOption
          description={t({ message: plural(3, { one: "# mistake", other: "# mistakes" }) })}
          maxMistakes={3}
          title={t`Standard`}
        />
        <HomeScreenMistakesOption
          description={t({ message: plural(0, { one: "# mistake", other: "# mistakes" }) })}
          maxMistakes={0}
          title={t`Hardcore`}
        />
      </AppChoice>
    </View>
  );
};
