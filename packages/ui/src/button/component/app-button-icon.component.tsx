import { withUnistyles } from "react-native-unistyles";

import type { UnistylesThemeInterface } from "@suuudokuuu/theme";
import type { LucideIcon } from "lucide-react-native";
import type { ComponentType } from "react";

interface Props {
  readonly icon: LucideIcon;
  readonly uniProps: (theme: UnistylesThemeInterface) => { readonly color: string };
}

export const AppButtonIcon: ComponentType<Props> = withUnistyles(
  ({ icon: Icon, color }: Pick<Props, "icon"> & ReturnType<Props["uniProps"]>) => (
    <Icon color={color} size={18} />
  ),
);
