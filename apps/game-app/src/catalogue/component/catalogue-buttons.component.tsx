import { AppActionBar, AppButton, AppIconButton } from "@suuudokuuu/ui";
import House from "lucide-react-native/icons/house";
import Play from "lucide-react-native/icons/play";
import Share from "lucide-react-native/icons/share-2";
import { View } from "react-native";

import { emptyFn } from "@rnw-community/shared";

import { CatalogueSelectorsEnum } from "../enum/catalogue-selectors.enum.ts";
import { CatalogueStyles as styles } from "../style/catalogue.style.ts";

const Variants = ["primary", "secondary", "accent", "danger", "plain"] as const;
const Sizes = ["sm", "md", "lg"] as const;

export const CatalogueButtons = () => {
  const shareButton = <AppIconButton accessibilityLabel="Share" icon={Share} onPress={emptyFn} />;
  const homeButton = <AppIconButton accessibilityLabel="Home" icon={House} onPress={emptyFn} />;

  return (
    <View style={styles.section} testID={CatalogueSelectorsEnum.Buttons}>
      {Variants.map((variant) => (
        <View key={variant} style={styles.row}>
          <AppButton icon={Play} onPress={emptyFn} text={variant} variant={variant} />
          <AppButton disabled onPress={emptyFn} text="Disabled" variant={variant} />
          <AppButton isLoading onPress={emptyFn} text="Loading" variant={variant} />
        </View>
      ))}
      <View style={styles.row}>
        {Sizes.map((size) => (
          <AppButton key={size} onPress={emptyFn} size={size} text={size} />
        ))}
        {Sizes.map((size) => (
          <AppIconButton
            accessibilityLabel={size}
            icon={House}
            key={size}
            onPress={emptyFn}
            size={size}
          />
        ))}
      </View>
      <AppButton detail="Easy · Standard" onPress={emptyFn} size="lg" text="Start puzzle" />
      <AppButton
        detail="Medium · Standard"
        icon={Play}
        onPress={emptyFn}
        size="lg"
        text="Continue"
      />
      <AppActionBar left={shareButton} right={homeButton}>
        <AppButton onPress={emptyFn} text="New puzzle" />
      </AppActionBar>
    </View>
  );
};
