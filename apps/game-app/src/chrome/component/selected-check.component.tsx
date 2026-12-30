import Check from "lucide-react-native/icons/check";
import { use } from "react";

import { ThemeContext } from "../../theme/context/theme.context.ts";

const CheckSize = 22;

export const SelectedCheck = () => {
  const { theme } = use(ThemeContext);

  return <Check color={theme.colors.text.primary} size={CheckSize} strokeWidth={2.25} />;
};
