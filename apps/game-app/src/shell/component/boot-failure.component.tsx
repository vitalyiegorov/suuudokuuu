import { useAtomRefresh } from "@effect/atom-react/Hooks";
import { useLingui } from "@lingui/react/macro";
import { AppButton, AppStatus } from "@suuudokuuu/ui";
import { View } from "react-native";

import { databaseBootAtom } from "../../storage/store/database-boot-atom.store.ts";
import { BootFailureStyles as styles } from "../style/boot-failure.style.ts";

export const BootFailure = () => {
  const { t } = useLingui();
  const retryBoot = useAtomRefresh(databaseBootAtom);

  return (
    <View style={styles.container}>
      <View accessibilityRole="alert">
        <AppStatus title={t`Unable to load your game`} />
      </View>
      <AppButton onPress={retryBoot} text={t`Try again`} />
    </View>
  );
};
