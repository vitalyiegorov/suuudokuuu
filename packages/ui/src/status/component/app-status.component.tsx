import { View } from "react-native";

import { isNotEmptyString } from "@rnw-community/shared";

import { AppText } from "../../text/component/app-text.component.tsx";
import { AppStatusStyles as styles } from "../style/app-status.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children?: ReactNode;
  readonly description?: string;
  readonly testID?: string;
  readonly title: string;
}

export const AppStatus = ({ children, description, testID, title }: Props) => (
  <View style={styles.root} testID={testID}>
    <AppText style={styles.text} variant="heading">
      {title}
    </AppText>
    {isNotEmptyString(description) && (
      <AppText style={styles.text} tone="hint">
        {description}
      </AppText>
    )}
    {children}
  </View>
);
