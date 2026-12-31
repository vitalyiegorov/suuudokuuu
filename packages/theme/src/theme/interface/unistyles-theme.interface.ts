import type { AccentFillInterface } from "./accent-fill.interface.ts";
import type { TextStyleTokenInterface } from "./text-style-token.interface.ts";
import type { ThemeInterface } from "./theme.interface.ts";

export interface UnistylesThemeInterface {
  readonly accentFill: AccentFillInterface;
  readonly colors: ThemeInterface["colors"];
  readonly spacing: {
    readonly xs: number;
    readonly sm: number;
    readonly md: number;
    readonly inset: number;
    readonly lg: number;
    readonly xl: number;
    readonly xxl: number;
  };
  readonly text: {
    readonly display: TextStyleTokenInterface;
    readonly title: TextStyleTokenInterface;
    readonly heading: TextStyleTokenInterface;
    readonly label: TextStyleTokenInterface;
    readonly body: TextStyleTokenInterface;
    readonly captionStrong: TextStyleTokenInterface;
    readonly caption: TextStyleTokenInterface;
    readonly overline: TextStyleTokenInterface;
  };
  readonly control: {
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
  };
  readonly state: {
    readonly disabledOpacity: number;
    readonly focusRingOffset: number;
    readonly focusRingWidth: number;
    readonly hoverOpacity: number;
    readonly pressedOpacity: number;
    readonly pressedScale: number;
  };
  readonly radius: {
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly pill: number;
  };
  readonly contentWidth: {
    readonly narrow: number;
    readonly standard: number;
  };
}
