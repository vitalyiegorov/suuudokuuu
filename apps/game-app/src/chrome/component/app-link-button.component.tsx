import { AppButton } from "@suuudokuuu/ui";
import { ImpactFeedbackStyle } from "expo-haptics";
import { useRouter } from "expo-router";

import { isDefined } from "@rnw-community/shared";

import { useVibration } from "../../preference/hook/use-vibration.hook.ts";

import type { Link } from "expo-router";
import type { ComponentProps } from "react";

interface Props extends ComponentProps<typeof AppButton> {
  readonly href?: ComponentProps<typeof Link>["href"];
  readonly dismissTo?: ComponentProps<typeof Link>["dismissTo"];
}

export const AppLinkButton = ({ dismissTo, href, onPress, ...restProps }: Props) => {
  const router = useRouter();
  const [, hapticImpact] = useVibration();

  const handlePress: Props["onPress"] = (event) => {
    onPress?.(event);

    hapticImpact(ImpactFeedbackStyle.Light);

    if (isDefined(href)) {
      if (dismissTo === true) {
        router.dismissTo(href);
      } else {
        router.navigate(href);
      }
    }
  };

  return <AppButton {...restProps} onPress={handlePress} />;
};
