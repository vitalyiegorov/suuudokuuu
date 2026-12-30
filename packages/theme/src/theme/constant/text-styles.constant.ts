import type { UnistylesThemeInterface } from "../interface/unistyles-theme.interface.ts";

const boldFont = "Inter_700Bold";
const mediumFont = "Inter_500Medium";

export const TextStylesConstant: UnistylesThemeInterface["text"] = {
  display: { fontFamily: boldFont, fontSize: 56, lineHeight: 60 },
  title: { fontFamily: boldFont, fontSize: 30, lineHeight: 36 },
  heading: { fontFamily: boldFont, fontSize: 20, lineHeight: 26 },
  label: { fontFamily: boldFont, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: mediumFont, fontSize: 16, lineHeight: 22 },
  captionStrong: { fontFamily: boldFont, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: mediumFont, fontSize: 13, lineHeight: 18 },
  overline: { fontFamily: boldFont, fontSize: 11, lineHeight: 14, textTransform: "uppercase" },
};
