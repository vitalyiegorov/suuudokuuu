import { View } from "react-native";

import { ChromeScrollPage } from "../../chrome/component/chrome-scroll-page.component.tsx";
import { GameResultPageStyles as styles } from "../style/game-result-page.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly backdrop?: ReactNode;
  readonly children: ReactNode;
  readonly footer: ReactNode;
  readonly testID: string;
}

export const GameResultPage = ({ backdrop, children, footer, testID }: Props): ReactNode => (
  <ChromeScrollPage backdrop={backdrop} footer={footer} testID={testID}>
    <View style={styles.content}>{children}</View>
  </ChromeScrollPage>
);
