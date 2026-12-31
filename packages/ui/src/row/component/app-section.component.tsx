import { View } from "react-native";

import { isDefined, isNotEmptyString } from "@rnw-community/shared";

import { AppCard } from "../../card/component/app-card.component.tsx";
import { AppText } from "../../text/component/app-text.component.tsx";
import { AppSectionStyles as styles } from "../style/app-section.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly testID?: string;
  readonly title?: string;
  readonly trailing?: ReactNode;
}

export const AppSection = ({ children, testID, title, trailing }: Props) => {
  const fitProps = isDefined(trailing) && { adjustsFontSizeToFit: true, numberOfLines: 1 };

  return (
    <View style={styles.section} testID={testID}>
      {isNotEmptyString(title) && (
        <View style={styles.header}>
          <AppText
            {...fitProps}
            accessibilityRole="header"
            style={styles.title}
            tone="hint"
            variant="captionStrong"
          >
            {title}
          </AppText>
          {trailing}
        </View>
      )}
      <AppCard style={styles.card}>{children}</AppCard>
    </View>
  );
};
