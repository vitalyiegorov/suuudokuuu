import { use } from "react";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameResultNoteStyles as styles } from "../style/game-result-note.style.ts";

import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";

const IconSize = 18;

interface Props {
  readonly children: ReactNode;
  readonly icon?: LucideIcon;
}

export const GameResultNote = ({ children, icon: Icon }: Props) => {
  const { theme } = use(ThemeContext);
  const color = theme.colors.text.primary;
  const textStyles = [styles.text, { color }];

  return (
    <View style={styles.note}>
      {isDefined(Icon) ? <Icon color={color} size={IconSize} strokeWidth={2.6} /> : null}

      <BlackText style={textStyles}>{children}</BlackText>
    </View>
  );
};
