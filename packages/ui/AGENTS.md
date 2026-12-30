# Shared UI Package

Shared React Native components and hooks, consumed by the Expo app.

- This package and `@suuudokuuu/theme` are the design system. Screens in `apps/game-app` take every button, row, card, chip, text and sheet header from here. It knows no game rules, storage, routes or translated text.
- Each component family has a module: `bar`, `button`, `card`, `chip`, `choice`, `fit-text`, `layout`, `metric-strip`, `press`, `progress-bar`, `row`, `sheet`, `status`, `text`, `tile` and `toggle`. `toggle` also holds the reduced motion context and the Unistyles helper for animated styles. `src/@generic` holds only what two modules share.
- Extend a component before you add one, and add one only when at least two screens need it. A new component or state goes into the catalogue (`apps/game-app/src/catalogue`) in the same change; `bun run --cwd tests/web-tests test:catalogue` compares its pictures.
- `AppText` is the only text component, and `AppFitText` is its form for a line that must fit its box: it grows up to `maximumScale` (1.4 by default) and then shrinks. A screen picks a `variant` and a `tone`, never a size, weight or font. Animated text and text inputs take the same look from `useAppTextStyles`. `AppPressable` is the only pressable: it owns the hover, press, focus and disabled look.
- Lists on a page sit in an `AppSection` card. Its title is quiet, so the content leads, and it lines up with the text of the rows. Lists on a sheet have no card, because the sheet already is one. Rows of a data table use `density="compact"` with the column labels once in the section's `trailing`; every other row is regular. The chosen row and the chosen chip set `isSelected`.
- `AppDivider` starts at the text and ends at the content edge. In a card that pads its content, pass `inset="none"`.
- Define themed styles in the `style` folder of the module with `StyleSheet.create(theme => ...)` from Unistyles. Static colors belong in styles; use `withUnistyles` for themed non-style props and `useUnistyles` only when an animated component needs theme values. React Compiler keeps the result of `resolveUnistyleForAnimated` for good, so its type rejects colors: an animated component takes them from the theme. It drops `_web` styles too, so its type rejects them.
- Use Unistyles variants for supported visual differences. Keep only variants used by consumers, and preserve caller style overrides.
- Export components from `src/index.ts` and keep implementation helpers internal. Do not add other entry points. The theme contract and the design tokens are in `@suuudokuuu/theme`, and `unistyles-env.d.ts` gives them to the Unistyles types of this package.
- Supply `ReduceMotionContext` from the application's resolved system and user motion preference. Shared UI does not subscribe to platform motion settings.
- Follow the root component, accessibility, Effect and testing rules. Pure utility tests live under `test`; retain the package coverage gates.
